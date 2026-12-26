// 전 업종·전 평수(8~40)·두 모양의 배치를 검사한다: 겹침 없음, 매장 밖으로 안 나감, 문에서 모든 자리·화장실·카운터까지 걸어갈 수 있음.
// 실행: npx tsx scripts/check-plan.ts
import { BIZ, DECO, MAX_P, MIN_P, hit, makePlan, type Shape } from "../lib/plan";
const G = 0.05;
let bad = 0;
const rows: string[] = [];
for (const b of BIZ) for (const s of ["wide", "deep"] as Shape[]) for (let p = MIN_P; p <= MAX_P; p++) {
  const L = makePlan(b.id, p, s);
  const err: string[] = [];
  L.items.forEach((a, i) => {
    if (a.x < -0.01 || a.y < -0.01 || a.x + a.w > L.W + 0.01 || a.y + a.d > L.D + 0.01) err.push(`밖 ${a.k}`);
    L.items.slice(i + 1).forEach((c) => hit(a, c) && err.push(`겹침 ${a.k}-${c.k}`));
  });
  // 길 찾기: 어깨 폭 60cm 사람이 지나갈 수 있는 칸
  const R = 0.3;
  const nx = Math.floor(L.W / G), ny = Math.floor(L.D / G);
  const solid = L.items.filter((i) => !DECO.includes(i.k));
  const ok = (cx: number, cy: number) => {
    if (cx < R || cx > L.W - R || cy < R) return false;
    return !solid.some((i) => { const dx = Math.max(i.x - cx, 0, cx - i.x - i.w), dy = Math.max(i.y - cy, 0, cy - i.y - i.d); return dx * dx + dy * dy < R * R - 1e-6; });
  };
  const seen = new Uint8Array(nx * ny);
  const q: number[] = [];
  const sx = Math.round((L.door.x + L.door.w / 2) / G), sy = ny - 7;
  if (ok(sx * G, sy * G)) { q.push(sy * nx + sx); seen[sy * nx + sx] = 1; } else err.push("문 막힘");
  while (q.length) { const c = q.pop()!; const x = c % nx, y = (c / nx) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= nx || Y >= ny || seen[Y * nx + X] || !ok(X * G, Y * G)) continue; seen[Y * nx + X] = 1; q.push(Y * nx + X); } }
  const near = (i: { x: number; y: number; w: number; d: number }, m = 0.45) => { for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) if (seen[y * nx + x]) { const cx = x * G, cy = y * G; const dx = Math.max(i.x - cx, 0, cx - i.x - i.w), dy = Math.max(i.y - cy, 0, cy - i.y - i.d); if (dx * dx + dy * dy < m * m) return true; } return false; };
  for (const i of solid) if (["table", "stool", "counter", "salonchair", "wash", "desk", "island", "sofa"].includes(i.k) && !near(i, i.k === "table" ? 0.85 : 0.45)) err.push(`못 감 ${i.k}`);
  for (const i of solid) if (i.k === "room" && i.label === "화장실" && !near({ x: i.x + 0.3, y: i.y + i.d, w: 0.7, d: 0.01 })) err.push("화장실 못 감");
  if (!(L.seats + L.stations + L.islands)) err.push("자리 0");
  if (err.length) { bad++; console.log(b.id, s, p, [...new Set(err)].join(", ")); }
  if ([8, 10, 15, 20, 30, 40].includes(p)) rows.push(`${b.id} ${s} ${p}평 ${L.W.toFixed(1)}x${L.D.toFixed(1)} 좌석${L.seats} 테이블${L.tables}(4인 ${L.tables4}) 시술${L.stations} 샴푸${L.washes} 진열${L.islands} 안쪽 ${Math.round((L.back / L.area) * 100)}%`);
}
console.log(rows.join("\n"));
console.log(bad ? `실패 ${bad}` : "모두 통과");
process.exit(bad ? 1 : 0);
