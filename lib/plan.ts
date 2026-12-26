// 평수별 매장 배치 계산 — 3D 미리보기(components/planner)와 평면도(SVG)가 같은 결과를 쓴다.
// 왜: "10평 카페 도면", "10평 식당 테이블 개수"처럼 평수로 찾는 사람이 많은데 우리 글에는 그림이 없었다(2026-12-26).
// 좌석 수는 지어낸 숫자가 아니라 이 배치에 실제로 놓인 의자를 센 값이다. 규칙을 바꾸면 scripts/check-plan.ts 로 전 평수를 다시 검사한다.
//
// 단위는 m. x = 가로(왼→오), y = 깊이(안쪽 벽 0 → 앞 유리 D). 물건의 x,y 는 왼쪽 안쪽 모서리.
// 의자 자리 0.48m, 지나는 길 0.9m 는 content/insights/cafe-bar-table-dimensions.md 에 정리한 계산법과 같다.

export type Biz = "cafe" | "restaurant" | "salon" | "retail";
export type Shape = "wide" | "deep";

export type Kind =
  | "room" // 벽으로 막힌 방(주방·화장실·창고)
  | "backbar" | "counter" | "table" | "chair" | "bench" | "winbar" | "stool"
  | "stove" | "prep" | "station" | "salonchair" | "wash" | "desk" | "sofa"
  | "shelf" | "island" | "plant" | "person";

// 바라보는 방향: 앞(n = 안쪽 벽, s = 앞 유리, w = 왼쪽, e = 오른쪽)
export type Dir = "n" | "s" | "w" | "e";

export type Item = { k: Kind; x: number; y: number; w: number; d: number; dir?: Dir; label?: string };

export type Plan = {
  biz: Biz;
  pyeong: number;
  shape: Shape;
  W: number;
  D: number;
  area: number;
  door: { x: number; w: number };
  items: Item[];
  seats: number; // 손님 의자
  tables: number;
  tables4: number;
  stations: number; // 미용실 시술 의자
  washes: number;
  islands: number;
  back: number; // 손님이 안 쓰는 면적(주방·바·창고·화장실) ㎡
};

export const PYEONG = 3.3058;
export const MIN_P = 8;
export const MAX_P = 40;
export const SEAT = 0.48;
export const AISLE = 0.9;

export const BIZ: { id: Biz; name: string; form: "카페" | "식당" | "뷰티" | "리테일" }[] = [
  { id: "cafe", name: "카페", form: "카페" },
  { id: "restaurant", name: "식당", form: "식당" },
  { id: "salon", name: "미용실", form: "뷰티" },
  { id: "retail", name: "옷·소품 매장", form: "리테일" },
];

type Rect = { x: number; y: number; w: number; d: number };
export const hit = (a: Rect, b: Rect) =>
  a.x < b.x + b.w - 0.001 && b.x < a.x + a.w - 0.001 && a.y < b.y + b.d - 0.001 && b.y < a.y + a.d - 0.001;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function makePlan(biz: Biz, pyeong: number, shape: Shape): Plan {
  const p = clamp(Math.round(pyeong), MIN_P, MAX_P);
  const area = p * PYEONG;
  // 작은 매장은 가로로 넓어도 정사각에 가깝게 잡는다(안쪽 시설을 빼면 깊이가 남지 않아서).
  const wide = p <= 12 ? 1 : p <= 15 ? 1.12 : 1.25;
  const W = shape === "wide" ? Math.sqrt(area * wide) : Math.sqrt(area / 1.4);
  const D = area / W;
  const items: Item[] = [];
  const keep: Rect[] = []; // 비워 둘 곳(줄 서는 자리, 문 앞)
  const add = (...list: Item[]) => items.push(...list);
  const free = (r: Rect) =>
    r.x >= -0.001 && r.y >= -0.001 && r.x + r.w <= W + 0.001 && r.y + r.d <= D + 0.001 &&
    !items.some((i) => hit(i, r)) && !keep.some((k) => hit(k, r));
  // 의자까지 한 덩어리로 놓는다. 하나라도 걸리면 그 테이블은 놓지 않는다.
  const tryAdd = (group: Item[]) => {
    if (!group.every(free)) return false;
    add(...group);
    return true;
  };

  let back = 0;
  let doorX = 0;
  const doorW = 1.0;
  const setDoor = (cx: number) => {
    doorX = clamp(cx - doorW / 2, 0.3, W - doorW - 0.3);
    keep.push({ x: doorX, y: D - 1.3, w: doorW, d: 1.3 });
  };

  const wcW = 1.3;
  const wcD = 1.6;

  if (biz === "cafe") {
    // 안쪽: 바(뒤 작업대 + 일하는 길 + 앞 카운터), 오른쪽 구석에 화장실·창고
    const storeSide = p >= 14 && W - wcW - 1.6 >= 4.2;
    const storeStack = p >= 14 && !storeSide;
    let barW = W - wcW;
    let wcBottom = wcD;
    if (storeStack) {
      add({ k: "room", x: W - wcW, y: 0, w: wcW, d: 1.5, dir: "w", label: "창고" });
      add({ k: "room", x: W - wcW, y: 1.5, w: wcW, d: wcD, dir: "s", label: "화장실" });
      wcBottom = 1.5 + wcD;
    } else {
      add({ k: "room", x: W - wcW, y: 0, w: wcW, d: wcD, dir: "s", label: "화장실" });
      if (storeSide) {
        add({ k: "room", x: W - wcW - 1.6, y: 0, w: 1.6, d: wcD, dir: "w", label: "창고" });
        barW -= 1.6;
      }
    }
    barW = Math.min(barW, 6.4);
    const work = 0.95;
    add({ k: "backbar", x: 0, y: 0, w: barW - (storeStack ? 0.7 : 0), d: 0.6, dir: "s" });
    const cY = 0.6 + work;
    const cW = barW - 0.8; // 오른쪽 0.8m 는 직원이 드나드는 길
    add({ k: "counter", x: 0, y: cY, w: cW, d: 0.7, dir: "s", label: "주문·제조 바" });
    add({ k: "person", x: cW * 0.4, y: 0.75, w: 0.45, d: 0.35, dir: "s" });
    const barD = cY + 0.7;
    back = barW * barD + wcW * wcBottom + (storeSide ? 1.6 * wcD : 0);
    keep.push({ x: 0, y: barD, w: Math.min(W, cW + 0.8), d: 1.05 }); // 줄 서는 자리
    keep.push({ x: W - wcW - 0.2, y: wcBottom, w: wcW + 0.2, d: 0.9 }); // 화장실 문 앞

    const cols = columns(W, 1.68, 1.68, 1.66);
    setDoor(cols.aisles[Math.floor((cols.aisles.length - 1) / 2)]);
    // 앞 유리를 보고 앉는 바 자리
    const winY = D - 0.4;
    const segs: [number, number][] = [[0.15, doorX - 0.25], [doorX + doorW + 0.25, W - 0.15]];
    const hall = D - barD - 1.05;
    let winUsed = 0;
    if (hall > 0.8) {
      segs.forEach(([a, b]) => {
        const n = Math.floor((b - a) / 0.62);
        if (n < 2) return;
        const bar: Item = { k: "winbar", x: a, y: winY, w: b - a, d: 0.4, dir: "s" };
        const pitch = (b - a) / n;
        const st: Item[] = Array.from({ length: n }, (_, i) => ({
          k: "stool" as const, x: a + pitch * (i + 0.5) - 0.18, y: winY - 0.4, w: 0.36, d: 0.36, dir: "s" as const,
        }));
        if (tryAdd([bar, ...st])) winUsed = 0.8;
      });
    }
    const yEnd = D - (winUsed ? winUsed + 0.75 : 0.25);
    fillTables(cols, barD + 0.2, yEnd, { wall: "two", mid: p >= 20 ? "four" : "two" });
  }

  if (biz === "restaurant") {
    const kW = W - wcW;
    const kD = clamp((area * 0.24) / kW, 1.9, 3.8);
    add({ k: "room", x: 0, y: 0, w: kW, d: kD, dir: "s", label: "주방" });
    add({ k: "room", x: W - wcW, y: 0, w: wcW, d: wcD, dir: "s", label: "화장실" });
    back = kW * kD + wcW * wcD;
    keep.push({ x: 0, y: kD, w: kW, d: AISLE }); // 음식 나오는 길
    keep.push({ x: W - wcW - 0.1, y: wcD, w: wcW + 0.1, d: Math.max(AISLE, kD - wcD + AISLE) });
    const cols = columns(W, 1.2, 1.2, 1.71);
    setDoor(cols.aisles[Math.floor((cols.aisles.length - 1) / 2)]);
    // 계산대는 문 오른쪽 앞 구석
    if (p >= 13) add({ k: "desk", x: W - 1.05, y: D - 0.6, w: 1.0, d: 0.5, dir: "w", label: "계산" });
    fillTables(cols, kD + AISLE, D - 0.1, { wall: "side4", mid: "four" });
  }

  if (biz === "salon") {
    const mixW = p >= 13 && W >= 5.6 ? 1.5 : 0;
    const stripD = 1.75;
    add({ k: "room", x: W - wcW, y: 0, w: wcW, d: stripD, dir: "s", label: "화장실" });
    if (mixW) add({ k: "room", x: W - wcW - mixW, y: 0, w: mixW, d: stripD, dir: "s", label: "약제·창고" });
    const washMax = Math.floor((W - wcW - mixW - 0.1) / 0.95);
    keep.push({ x: 0, y: stripD, w: W, d: AISLE });
    // 시술 자리: 양쪽 벽 + 폭이 넓으면 가운데 양면 거울
    const depth = 1.65;
    const y0 = stripD + AISLE;
    const y1 = D - 1.3;
    const rows = Math.max(1, Math.floor((y1 - y0 + 0.2) / 1.35));
    const pitch = Math.min(1.7, (y1 - y0) / rows);
    const mids = Math.max(0, Math.floor((W - depth * 2 - 0.9) / (depth * 2 + 0.9)));
    setDoor(mids % 2 === 0 ? W / 2 : depth + 0.45 + (W - depth * 2 - mids * depth * 2) / (mids + 1) / 2);
    const st = (x: number, y: number, dir: Dir): Item[] =>
      dir === "w"
        ? [{ k: "station", x, y, w: 0.35, d: 1.1, dir }, { k: "salonchair", x: x + 0.5, y: y + 0.25, w: 0.6, d: 0.6, dir }]
        : [{ k: "station", x: x - 0.35, y, w: 0.35, d: 1.1, dir }, { k: "salonchair", x: x - 1.1, y: y + 0.25, w: 0.6, d: 0.6, dir }];
    for (let r = 0; r < rows; r++) {
      const y = y0 + pitch * r + (pitch - 1.1) / 2;
      tryAdd(st(0, y, "w"));
      tryAdd(st(W, y, "e"));
      const gap = (W - depth * 2 - mids * depth * 2) / (mids + 1);
      for (let m = 0; m < mids; m++) {
        const cx = depth + gap * (m + 1) + depth * 2 * m + depth;
        tryAdd([...st(cx, y, "w"), ...st(cx, y, "e")]);
      }
    }
    const stations = items.filter((i) => i.k === "salonchair").length;
    const washN = clamp(Math.round(stations / 3), 1, washMax);
    for (let i = 0; i < washN; i++) add({ k: "wash", x: 0.15 + i * 0.95, y: 0.1, w: 0.7, d: 1.5, dir: "s" });
    back = W * stripD;
    tryAdd([{ k: "desk", x: doorX + doorW + 0.35, y: D - 1.15, w: Math.min(1.3, W - doorX - doorW - 0.5), d: 0.5, dir: "w", label: "접수" }]);
    const sofaW = Math.min(1.8, doorX - 0.35);
    if (sofaW >= 0.8) tryAdd([{ k: "sofa", x: 0.15, y: D - 0.85, w: sofaW, d: 0.7, dir: "n" }]);
  }

  if (biz === "retail") {
    const fit = p >= 20 ? 2 : 1;
    const stripD = 1.4;
    const stockW = clamp(W * 0.34, 1.5, 3.4);
    add({ k: "room", x: 0, y: 0, w: stockW, d: stripD, dir: "s", label: "창고" });
    for (let i = 0; i < fit; i++)
      add({ k: "room", x: W - 1.1 * (i + 1), y: 0, w: 1.1, d: stripD, dir: "s", label: "피팅룸" });
    const midW = W - stockW - 1.1 * fit;
    const cW = clamp(midW - 0.7, 0.9, 2.2);
    add({ k: "counter", x: stockW, y: stripD - 0.55, w: cW, d: 0.55, dir: "s", label: "계산" });
    add({ k: "person", x: stockW + cW * 0.4, y: 0.3, w: 0.45, d: 0.35, dir: "s" });
    back = W * stripD;
    keep.push({ x: 0, y: stripD, w: W, d: 1.0 });
    setDoor(W / 2);
    const sy = stripD + 1.0;
    const sd = D - 0.7 - sy;
    const units = Math.max(1, Math.round(sd / 1.25));
    for (let i = 0; i < units; i++) {
      add({ k: "shelf", x: 0, y: sy + (sd / units) * i, w: 0.42, d: sd / units - 0.06, dir: "e" });
      add({ k: "shelf", x: W - 0.42, y: sy + (sd / units) * i, w: 0.42, d: sd / units - 0.06, dir: "w" });
    }
    const iw = 1.4;
    const id = 0.8;
    const inner = W - 0.84;
    const nc = Math.max(1, Math.floor((inner - 1.0) / (iw + 1.0)));
    const y1 = D - 1.35;
    const nr = Math.max(1, Math.floor((y1 - sy + 1.0) / (id + 1.0)));
    const gx = (inner - nc * iw) / (nc + 1);
    const gy = nr > 1 ? (y1 - sy - nr * id) / (nr - 1) : 0;
    for (let c = 0; c < nc; c++)
      for (let r = 0; r < nr; r++)
        tryAdd([{ k: "island", x: 0.42 + gx * (c + 1) + iw * c, y: sy + (nr > 1 ? (id + gy) * r : 0), w: iw, d: id, dir: "s" }]);
  }

  // 화분은 앞 구석이 비면 하나
  tryAdd([{ k: "plant", x: 0.12, y: D - 0.55, w: 0.42, d: 0.42 }]) ||
    tryAdd([{ k: "plant", x: W - 0.54, y: D - 0.55, w: 0.42, d: 0.42 }]);

  const count = (k: Kind) => items.filter((i) => i.k === k).length;
  return {
    biz, pyeong: p, shape, W, D, area,
    door: { x: doorX, w: doorW },
    items,
    seats: count("chair") + count("stool") + items.filter((i) => i.k === "bench").length,
    tables: count("table"),
    tables4: items.filter((i) => i.k === "table" && Math.max(i.w, i.d) > 1).length,
    stations: count("salonchair"),
    washes: count("wash"),
    islands: count("island"),
    back,
  };

  // 벽 줄 2개 + 가운데 줄 n개. 남는 폭은 지나는 길에 고루 나눈다.
  function columns(width: number, left: number, right: number, mid: number) {
    const two = width >= left + right + AISLE;
    const n = two ? Math.max(0, Math.floor((width - left - right - AISLE) / (mid + AISLE))) : 0;
    const gap = two ? (width - left - right - n * mid) / (n + 1) : width - left;
    const midX = Array.from({ length: n }, (_, i) => left + gap * (i + 1) + mid * i);
    const aisles = Array.from({ length: n + 1 }, (_, i) => left + gap * (i + 0.5) + mid * i);
    return { two, midX, aisles };
  }

  function fillTables(
    c: ReturnType<typeof columns>, y0: number, y1: number,
    o: { wall: "two" | "side4"; mid: "two" | "four" }
  ) {
    // 앞(유리 쪽)에서 안쪽으로 채워야 줄 서는 자리와 부딪히는 안쪽 줄만 빠진다.
    const lane = (len: number, gap: number, put: (y: number) => void) => {
      for (let y = y1 - len; y >= y0 - 0.001; y -= len + gap) put(y);
    };
    if (o.wall === "two") {
      const wall = (dir: "w" | "e") => (y: number) => {
        const L = dir === "w";
        tryAdd([
          { k: "bench", x: L ? 0 : W - 0.5, y: y - 0.15, w: 0.5, d: 1.0, dir: L ? "e" : "w" },
          { k: "table", x: L ? 0.5 : W - 1.2, y, w: 0.7, d: 0.7 },
          { k: "chair", x: L ? 1.2 : W - 1.2 - SEAT, y: y + 0.11, w: SEAT, d: SEAT, dir: L ? "w" : "e" },
        ]);
      };
      lane(0.7, 0.4, wall("w"));
      if (c.two) lane(0.7, 0.4, wall("e"));
    } else {
      // 벽에 붙인 4인 테이블 — 의자는 앞뒤로 두 개씩
      const wall = (L: boolean) => (y: number) => {
        const x = L ? 0 : W - 1.2;
        tryAdd([
          { k: "table", x, y: y + SEAT, w: 1.2, d: 0.75 },
          ...[0.08, 0.64].flatMap((dx): Item[] => [
            { k: "chair", x: x + dx, y, w: SEAT, d: SEAT, dir: "s" },
            { k: "chair", x: x + dx, y: y + SEAT + 0.75, w: SEAT, d: SEAT, dir: "n" },
          ]),
        ]);
      };
      lane(1.71, 0.06, wall(true));
      if (c.two) lane(1.71, 0.06, wall(false));
    }
    const four = o.mid === "four";
    const len = four ? 1.2 : 0.7;
    const tw = four ? 0.75 : 0.7;
    c.midX.forEach((x) =>
      lane(len, 0.5, (y) => {
        const dy = four ? [0.08, 0.64] : [0.11];
        tryAdd([
          { k: "table", x: x + SEAT, y, w: tw, d: len },
          ...dy.flatMap((v): Item[] => [
            { k: "chair", x, y: y + v, w: SEAT, d: SEAT, dir: "e" },
            { k: "chair", x: x + SEAT + tw, y: y + v, w: SEAT, d: SEAT, dir: "w" },
          ]),
        ]);
      })
    );
  }
}

export const DECO: Kind[] = ["person", "plant"];

// 한 줄 요약 — 화면·상담 메모·검색 설명이 같은 말을 쓴다.
export function planCount(p: Plan): string {
  if (p.biz === "salon") return `시술 의자 ${p.stations}개 · 샴푸대 ${p.washes}개`;
  if (p.biz === "retail") return `가운데 진열대 ${p.islands}개 · 벽 진열 양쪽`;
  const bar = p.items.filter((i) => i.k === "stool").length;
  const parts = [p.tables && `테이블 ${p.tables}개`, bar && `창가 바 ${bar}자리`].filter(Boolean);
  return `좌석 ${p.seats}석 (${parts.join(", ")})`;
}

export const sizeChip = (p: number) => (p <= 10 ? "10평 이하" : p <= 20 ? "10~20평" : p < 50 ? "20~50평" : "50평 이상");
