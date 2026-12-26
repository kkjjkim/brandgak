import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Dir, Item, Plan } from "@/lib/plan";

// 매장 배치 3D — makePlan 이 정한 좌표를 그대로 세운다(여기서 배치를 새로 정하지 않는다).
// 가볍게 도는 것이 우선: 같은 재질끼리 한 덩어리로 합쳐 그리기 횟수를 십여 번으로 묶고,
// 움직일 때만 다시 그린다(가만히 있으면 배터리를 쓰지 않는다).

export type Tone = "wood" | "white" | "dark";

type Mat = "wood" | "seat" | "metal" | "body" | "top" | "wall" | "soft" | "accent" | "green" | "glow" | "mirror" | "skin" | "steel";
type Layer = 0 | 1 | 2 | 3; // 방·바 → 테이블 → 의자 → 소품 순서로 올라온다

const TONES: Record<Tone, Record<Exclude<Mat, "glow" | "mirror" | "green" | "steel">, number> & { floor: number; floor2: number; bg: number }> = {
  wood: { floor: 0xd9c3a3, floor2: 0xcdb492, bg: 0xf3f1ee, wall: 0xf6f3ee, body: 0xefe9e0, top: 0xb98a5a, wood: 0xc59a68, seat: 0xb07f4f, metal: 0x3a3836, soft: 0xa9b09a, accent: 0xd9683c, skin: 0x8f8a84 },
  white: { floor: 0xd4d6d8, floor2: 0xc9ccce, bg: 0xf1f2f3, wall: 0xfbfbfb, body: 0xf4f5f6, top: 0xaeb4b9, wood: 0xffffff, seat: 0xbfc5ca, metal: 0x8d949a, soft: 0x8fa3b5, accent: 0x2f5fd0, skin: 0x7e858b },
  dark: { floor: 0x6d6560, floor2: 0x625a55, bg: 0xeceae8, wall: 0x4a4441, body: 0x35302d, top: 0x8a5f3c, wood: 0x7b5233, seat: 0x3a3330, metal: 0xb18a55, soft: 0x7a3b30, accent: 0xd8a24a, skin: 0xb5aca5 },
};

const H = 2.5; // 벽 높이

class Batch {
  private parts = new Map<string, THREE.BufferGeometry[]>();
  private at = new THREE.Matrix4(); // 지금 놓는 물건의 자리·방향

  // 물건을 "앞을 보는 상태(+z)"로 만들고 방향만 돌린다.
  place(x: number, z: number, dir: Dir = "s") {
    const a = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 }[dir];
    this.at.makeRotationY(a).setPosition(x, 0, z);
    return this;
  }
  put(mat: Mat, layer: Layer, g: THREE.BufferGeometry, x: number, y: number, z: number, rx = 0, rz = 0) {
    const m = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, 0, rz)).setPosition(x, y, z);
    const geo = g.index ? g.toNonIndexed() : g;
    geo.applyMatrix4(m).applyMatrix4(this.at);
    const key = `${mat}|${layer}`;
    const list = this.parts.get(key);
    if (list) list.push(geo);
    else this.parts.set(key, [geo]);
    return this;
  }
  // 바닥 높이 y0 에서 h 만큼 솟은 상자
  box(mat: Mat, layer: Layer, w: number, h: number, d: number, x = 0, y0 = 0, z = 0) {
    return this.put(mat, layer, new THREE.BoxGeometry(w, h, d), x, y0 + h / 2, z);
  }
  cyl(mat: Mat, layer: Layer, r: number, h: number, x = 0, y0 = 0, z = 0, r2 = r, seg = 14) {
    return this.put(mat, layer, new THREE.CylinderGeometry(r2, r, h, seg), x, y0 + h / 2, z);
  }
  build(mats: Record<Mat, THREE.Material>, layers: THREE.Group[]) {
    this.parts.forEach((list, key) => {
      const [mat, layer] = key.split("|");
      const geo = mergeGeometries(list);
      list.forEach((g) => g.dispose());
      if (!geo) return;
      const mesh = new THREE.Mesh(geo, mats[mat as Mat]);
      mesh.castShadow = mat !== "glow" && mat !== "mirror";
      mesh.receiveShadow = mat !== "glow";
      layers[Number(layer)].add(mesh);
    });
  }
}

function draw(b: Batch, i: Item, ox: number, oz: number, n: number) {
  const cx = i.x + i.w / 2 - ox;
  const cz = i.y + i.d / 2 - oz;
  // 거울장은 벽 쪽에 서서 의자를 마주 본다(의자와 반대 방향)
  const dir = i.k === "station" ? (i.dir === "w" ? "e" : "w") : i.dir ?? "s";
  const side = dir === "e" || dir === "w";
  // 앞을 보는 상태로 돌려놓은 크기
  const w = side ? i.d : i.w;
  const d = side ? i.w : i.d;
  b.place(cx, cz, dir);
  switch (i.k) {
    case "chair":
      b.box("seat", 2, 0.42, 0.05, 0.4, 0, 0.43, 0).box("seat", 2, 0.42, 0.3, 0.035, 0, 0.56, -0.19);
      for (const [x, z] of [[-0.18, -0.17], [0.18, -0.17], [-0.18, 0.17], [0.18, 0.17]])
        b.box("metal", 2, 0.03, z < 0 ? 0.62 : 0.43, 0.03, x, 0, z);
      break;
    case "stool":
      b.cyl("seat", 2, 0.17, 0.06, 0, 0.68, 0).cyl("metal", 2, 0.02, 0.68, 0, 0, 0).cyl("metal", 2, 0.17, 0.02, 0, 0, 0);
      break;
    case "table": {
      b.place(cx, cz);
      b.box("wood", 1, i.w - 0.02, 0.04, i.d - 0.02, 0, 0.71, 0);
      if (Math.max(i.w, i.d) > 1) {
        const lx = i.w / 2 - 0.08;
        const lz = i.d / 2 - 0.08;
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box("metal", 1, 0.045, 0.71, 0.045, lx * sx, 0, lz * sz);
      } else {
        b.cyl("metal", 1, 0.035, 0.71).cyl("metal", 1, 0.22, 0.02);
      }
      // 컵·접시 몇 개 — 빈 테이블만 있으면 모형처럼 보인다
      if (n % 3 === 0) b.cyl("body", 3, 0.09, 0.015, 0.1, 0.75, 0.1).cyl("accent", 3, 0.035, 0.08, -0.12, 0.75, -0.08);
      if (n % 3 === 1) b.cyl("body", 3, 0.035, 0.08, 0.12, 0.75, -0.1);
      break;
    }
    case "bench":
      b.box("wood", 1, w, 0.4, d - 0.06, 0, 0, 0).box("soft", 1, w - 0.02, 0.07, d - 0.1, 0, 0.4, 0.02).box("soft", 1, w - 0.02, 0.42, 0.09, 0, 0.48, -d / 2 + 0.06);
      break;
    case "winbar":
      b.box("wood", 1, w, 0.045, d, 0, 0.99, 0).box("metal", 1, 0.04, 0.99, d - 0.08, -w / 2 + 0.04, 0, 0).box("metal", 1, 0.04, 0.99, d - 0.08, w / 2 - 0.04, 0, 0);
      break;
    case "counter":
      b.box("body", 0, w, 0.9, d - 0.08, 0, 0, 0).box("top", 0, w + 0.03, 0.05, d + 0.02, 0, 0.9, 0);
      for (let x = -w / 2 + 0.12; x < w / 2 - 0.05; x += 0.16) b.box("top", 0, 0.05, 0.8, 0.02, x, 0.05, d / 2 - 0.03);
      b.box("metal", 3, 0.3, 0.22, 0.05, -w / 2 + 0.35, 0.98, 0).box("mirror", 3, Math.min(0.8, w * 0.3), 0.32, d * 0.6, w / 2 - Math.min(0.8, w * 0.3) / 2 - 0.12, 0.95, 0);
      break;
    case "backbar": {
      b.box("body", 0, w, 0.86, d, 0, 0, 0).box("top", 0, w, 0.04, d, 0, 0.86, 0);
      b.box("wood", 0, w * 0.86, 0.04, 0.26, 0, 1.5, -d / 2 + 0.14).box("wood", 0, w * 0.86, 0.04, 0.26, 0, 1.9, -d / 2 + 0.14);
      // 에스프레소 머신·그라인더·선반 위 컵
      b.box("steel", 3, 0.75, 0.42, 0.45, -w * 0.12, 0.9, 0).box("accent", 3, 0.75, 0.06, 0.02, -w * 0.12, 1.2, 0.235);
      b.box("metal", 3, 0.18, 0.5, 0.25, -w * 0.12 + 0.6, 0.9, 0).cyl("metal", 3, 0.13, 0.05, w * 0.32, 0.88, 0);
      let c = 0;
      for (let x = -w * 0.4; x < w * 0.4; x += 0.2, c++) {
        if (c % 5 !== 3) b.cyl(c % 4 === 0 ? "accent" : "body", 3, 0.055, 0.13 + (c % 3) * 0.03, x, 1.54, -d / 2 + 0.14, 0.055, 10);
        if (c % 4 !== 1) b.cyl(c % 5 === 0 ? "soft" : "body", 3, 0.05, 0.16, x + 0.06, 1.94, -d / 2 + 0.14, 0.05, 10);
      }
      break;
    }
    case "room":
      if (i.label === "주방") {
        const t = 0.1;
        // 앞은 허리 높이 벽 + 음식 내는 선반, 안에는 조리대·화구·후드
        b.box("wall", 0, w * 0.78, 1.05, t, -w * 0.11, 0, d / 2 - t / 2).box("top", 0, w * 0.78, 0.05, 0.34, -w * 0.11, 1.05, d / 2 - 0.1);
        b.box("steel", 0, w - 0.3, 0.86, 0.62, 0, 0, -d / 2 + 0.34).box("steel", 0, Math.min(1.8, w * 0.45), 0.3, 0.7, -w * 0.18, 1.75, -d / 2 + 0.36);
        for (let k = 0; k < 3; k++) b.cyl("body", 3, 0.13, 0.03, -w * 0.18 - 0.4 + k * 0.4, 0.86, -d / 2 + 0.34);
        b.cyl("accent", 3, 0.14, 0.18, -w * 0.18, 0.89, -d / 2 + 0.34);
        if (d > 2.1) b.box("steel", 0, w * 0.5, 0.86, 0.6, 0, 0, d * 0.1);
        for (let k = 0; k < 3; k++) b.cyl("body", 3, 0.12, 0.02, -w * 0.25 + k * 0.45, 1.1, d / 2 - 0.1);
        b.box("wall", 0, t, 1.05, d, -w / 2 + t / 2, 0, 0).box("wall", 0, t, 1.8, d, w / 2 - t / 2, 0, 0);
      } else {
        b.box("wall", 0, w - 0.02, 2.1, d - 0.02, 0, 0, 0).box("wood", 0, Math.min(0.78, w * 0.62), 1.9, 0.03, 0, 0, d / 2).cyl("metal", 0, 0.03, 0.03, Math.min(0.28, w * 0.2), 0.95, d / 2 + 0.03);
      }
      break;
    case "station":
      // w = 벽을 따라 긴 쪽, 앞이 의자 쪽
      b.box("body", 0, 1.05, 1.95, 0.05, 0, 0, -0.15);
      b.box("mirror", 0, 0.72, 1.3, 0.02, 0, 0.62, -0.115).box("wood", 1, 0.9, 0.05, 0.28, 0, 0.72, -0.01);
      b.box("glow", 0, 0.025, 1.3, 0.025, -0.4, 0.62, -0.11).box("glow", 0, 0.025, 1.3, 0.025, 0.4, 0.62, -0.11);
      b.cyl("accent", 3, 0.03, 0.14, -0.3, 0.77, 0.02).cyl("soft", 3, 0.03, 0.18, -0.2, 0.77, 0.02);
      break;
    case "salonchair":
      b.cyl("metal", 2, 0.26, 0.04).cyl("metal", 2, 0.04, 0.42);
      b.box("soft", 2, 0.52, 0.12, 0.5, 0, 0.42, 0).box("soft", 2, 0.5, 0.5, 0.1, 0, 0.54, -0.22);
      b.box("metal", 2, 0.05, 0.05, 0.4, -0.28, 0.68, 0).box("metal", 2, 0.05, 0.05, 0.4, 0.28, 0.68, 0);
      break;
    case "wash":
      b.box("soft", 1, 0.56, 0.14, 0.95, 0, 0.36, 0.2).box("metal", 1, 0.4, 0.36, 0.8, 0, 0, 0.2);
      b.box("body", 1, 0.62, 0.85, 0.44, 0, 0, -d / 2 + 0.25).cyl("mirror", 1, 0.2, 0.04, 0, 0.85, -d / 2 + 0.27);
      break;
    case "desk": {
      b.place(cx, cz);
      b.box("body", 1, i.w, 0.95, i.d, 0, 0, 0).box("top", 1, i.w + 0.03, 0.04, i.d + 0.03, 0, 0.95, 0).box("metal", 3, 0.28, 0.24, 0.04, 0, 1.0, 0);
      break;
    }
    case "sofa":
      b.box("soft", 1, w, 0.4, d, 0, 0, 0).box("soft", 1, w, 0.42, 0.18, 0, 0.36, -d / 2 + 0.09);
      break;
    case "shelf": {
      b.box("wood", 1, w, 2.05, 0.03, 0, 0, -d / 2 + 0.02);
      for (const y of [0.35, 0.85, 1.35, 1.85]) b.box("wood", 1, w, 0.035, d - 0.04, 0, y, 0);
      for (const sx of [-1, 1]) b.box("metal", 1, 0.03, 2.05, d - 0.04, (sx * w) / 2 - sx * 0.02, 0, 0);
      const cm: Mat[] = ["accent", "body", "soft", "top"];
      [0.39, 0.89, 1.39].forEach((y, r) => {
        let k = n + r;
        for (let x = -w / 2 + 0.14; x < w / 2 - 0.1; x += 0.2, k++) b.box(cm[(k * 7 + r) % 4], 3, 0.13, 0.2 + ((k * 5) % 3) * 0.05, 0.2, x, y, 0.02);
      });
      break;
    }
    case "island": {
      b.box("wood", 1, w, 0.05, d, 0, 0.8, 0).box("wood", 1, w - 0.1, 0.04, d - 0.1, 0, 0.25, 0);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box("metal", 1, 0.045, 0.8, 0.045, sx * (w / 2 - 0.05), 0, sz * (d / 2 - 0.05));
      const cm: Mat[] = ["body", "accent", "soft", "top"];
      let k = n;
      for (let x = -w / 2 + 0.2; x < w / 2 - 0.1; x += 0.27, k++)
        for (const z of [-0.18, 0.18]) b.box(cm[(k + (z > 0 ? 1 : 0)) % 4], 3, 0.2, 0.05 + ((k * 3) % 4) * 0.05, 0.24, x, 0.85, z);
      break;
    }
    case "plant":
      b.cyl("body", 3, 0.13, 0.32, 0, 0, 0, 0.17);
      for (let k = 0; k < 7; k++) {
        const a = (k / 7) * Math.PI * 2;
        b.put("green", 3, new THREE.IcosahedronGeometry(0.17 + (k % 3) * 0.03, 1), Math.cos(a) * 0.13, 0.62 + (k % 4) * 0.19, Math.sin(a) * 0.13);
      }
      break;
    case "person":
      person(b);
      break;
  }
}

// 크기 가늠용 사람(약 170cm) — 얼굴 없는 모형
function person(b: Batch) {
  const limb = (r: number, h: number, x: number, y: number, z = 0, rz = 0) => b.put("skin", 3, new THREE.CapsuleGeometry(r, h, 3, 10), x, y, z, 0, rz);
  limb(0.065, 0.66, -0.085, 0.4);
  limb(0.065, 0.66, 0.085, 0.4);
  const torso = new THREE.CapsuleGeometry(0.15, 0.36, 4, 14);
  torso.scale(1.12, 1, 0.72);
  b.put("skin", 3, torso, 0, 1.1, 0);
  limb(0.045, 0.46, -0.225, 1.07, 0, -0.1);
  limb(0.045, 0.46, 0.225, 1.07, 0, 0.1);
  b.put("skin", 3, new THREE.SphereGeometry(0.105, 16, 12), 0, 1.57, 0);
}

function floorTexture(a: number, c: number, plank: boolean) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 512;
  const g = cv.getContext("2d")!;
  const col = (h: number) => `#${h.toString(16).padStart(6, "0")}`;
  g.fillStyle = col(a);
  g.fillRect(0, 0, 512, 512);
  if (plank) {
    for (let r = 0; r < 8; r++) {
      const off = (r * 197) % 512;
      for (let s = 0; s < 2; s++) {
        g.globalAlpha = 0.18 + ((r * 3 + s * 5) % 5) * 0.12;
        g.fillStyle = col(c);
        g.fillRect((off + s * 256) % 512, r * 64, 256, 64);
      }
      g.globalAlpha = 0.28;
      g.fillStyle = "#000";
      g.fillRect(0, r * 64, 512, 1.5);
      g.fillRect(off, r * 64, 1.5, 64);
    }
  } else {
    g.globalAlpha = 0.5;
    g.strokeStyle = col(c);
    g.lineWidth = 5;
    g.strokeRect(0, 0, 256, 256);
    g.strokeRect(256, 0, 256, 256);
    g.strokeRect(0, 256, 256, 256);
    g.strokeRect(256, 256, 256, 256);
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export type PlanScene = {
  setPlan: (p: Plan, tone: Tone) => void;
  resize: () => void;
  setActive: (on: boolean) => void;
  turn: (rad: number) => void;
  dispose: () => void;
};

export function mountPlanScene(canvas: HTMLCanvasElement, opts: { still: boolean }): PlanScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 120);
  scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc6ba, 1.75));
  const sun = new THREE.DirectionalLight(0xfff1dd, 2.7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 5;
  scene.add(sun, sun.target);

  let root: THREE.Group | null = null;
  let layers: THREE.Group[] = [];
  let walls: { mesh: THREE.Object3D; low: THREE.Object3D; hide: (az: number) => boolean }[] = [];
  let trash: { dispose: () => void }[] = [];
  let size = { W: 6, D: 8 };
  let born = 0;
  let az = opts.still ? 0.54 : 1.15;
  let target = 0.54;
  let raf = 0;
  let active = true;
  let dead = false;

  function clear() {
    if (!root) return;
    scene.remove(root);
    root.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
    trash.forEach((t) => t.dispose());
    trash = [];
  }

  function setPlan(p: Plan, tone: Tone) {
    clear();
    const t = TONES[tone];
    const { W, D, door } = p;
    size = { W, D };
    scene.background = new THREE.Color(t.bg);
    const std = (color: number, roughness = 0.8, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
    const mats: Record<Mat, THREE.Material> = {
      wood: std(t.wood, 0.62), seat: std(t.seat, 0.6), metal: std(t.metal, 0.45, 0.25), body: std(t.body, 0.75),
      top: std(t.top, 0.5), wall: std(t.wall, 0.95), soft: std(t.soft, 0.95), accent: std(t.accent, 0.6), skin: std(t.skin, 0.9),
      steel: std(0xb4babd, 0.4, 0.3),
      green: std(0x5e7d4f, 0.95),
      glow: new THREE.MeshBasicMaterial({ color: 0xfff3da }),
      mirror: new THREE.MeshStandardMaterial({ color: 0xd9e4ea, roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.8 }),
    };
    const tex = floorTexture(t.floor, t.floor2, tone !== "white");
    tex.repeat.set(W / 1.6, D / 1.6);
    const floorMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 });
    const glass = new THREE.MeshStandardMaterial({ color: 0xcfe0e6, roughness: 0.08, transparent: true, opacity: 0.16, depthWrite: false });
    const ground = new THREE.ShadowMaterial({ opacity: 0.16 });
    const slab = std(0xffffff, 0.9);
    trash = [...Object.values(mats), tex, floorMat, glass, ground, slab];

    root = new THREE.Group();
    const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, cast = true) => {
      const mesh = new THREE.Mesh(g, m);
      mesh.position.set(x, y, z);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      root!.add(mesh);
      return mesh;
    };
    const gm = add(new THREE.PlaneGeometry(80, 80), ground, 0, -0.16, 0, false);
    gm.rotation.x = -Math.PI / 2;
    add(new THREE.BoxGeometry(W + 0.24, 0.15, D + 0.24), slab, 0, -0.082, 0);
    const fl = add(new THREE.PlaneGeometry(W, D), floorMat, 0, 0.001, 0, false);
    fl.rotation.x = -Math.PI / 2;

    // 벽 — 카메라를 가리는 옆벽은 낮은 턱만 남긴다(인형집처럼 안이 보이게)
    const wallT = 0.12;
    add(new THREE.BoxGeometry(W + wallT * 2, H, wallT), mats.wall, 0, H / 2, -D / 2 - wallT / 2);
    walls = [-1, 1].map((s) => {
      const x = s * (W / 2 + wallT / 2);
      return {
        mesh: add(new THREE.BoxGeometry(wallT, H, D), mats.wall, x, H / 2, 0),
        low: add(new THREE.BoxGeometry(wallT, 0.16, D), mats.wall, x, 0.08, 0),
        hide: (a: number) => (s < 0 ? a < 0.02 : a > -0.02),
      };
    });

    // 앞면 — 검은 틀 + 유리
    const zf = D / 2;
    const frame = (w: number, h: number, x: number, y: number) => add(new THREE.BoxGeometry(w, h, 0.06), mats.metal, x, y, zf);
    const segs: [number, number][] = [[0, door.x], [door.x + door.w, W]];
    segs.forEach(([a, b]) => {
      const w = b - a;
      const x = (a + b) / 2 - W / 2;
      add(new THREE.PlaneGeometry(w, 2.2), glass, x, 1.1, zf, false);
      frame(w, 0.06, x, 0.03);
      const n = Math.max(1, Math.round(w / 1.6));
      for (let k = 0; k <= n; k++) frame(0.045, 2.25, a - W / 2 + (w / n) * k, 1.125);
    });
    frame(W, 0.07, 0, 2.25);
    const leaf = add(new THREE.PlaneGeometry(door.w, 2.15), glass, door.x - W / 2, 1.08, zf + door.w / 2 - 0.05, false);
    leaf.rotation.y = Math.PI / 2;
    add(new THREE.BoxGeometry(0.05, 2.15, 0.05), mats.metal, door.x - W / 2, 1.08, zf + door.w - 0.05);
    add(new THREE.BoxGeometry(0.05, 0.05, door.w), mats.metal, door.x - W / 2, 2.15, zf + door.w / 2 - 0.05);

    layers = [0, 1, 2, 3].map(() => new THREE.Group());
    root.add(...layers);
    const batch = new Batch();
    p.items.forEach((i, n) => draw(batch, i, W / 2, D / 2, n));
    // 들어오는 손님 한 명 — 문 앞에서 크기를 가늠하게
    batch.place(door.x + door.w / 2 - W / 2, zf + 0.75, "n");
    person(batch);
    batch.build(mats, layers);

    const r = Math.max(W, D) * 0.75 + 1.5;
    sun.position.set(-W * 0.5 - 3, 9, D * 0.55 + 3);
    Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 34 });
    sun.shadow.camera.updateProjectionMatrix();

    scene.add(root);
    born = opts.still ? -1e6 : performance.now();
    kick();
  }

  function frameCamera() {
    const { W, D } = size;
    const el = 0.72;
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    // 매장 여덟 모서리가 화면에 꽉 차게 거리를 정한다
    const look = new THREE.Vector3(0, 0.55, 0);
    camera.position.copy(dir).multiplyScalar(10).add(look);
    camera.lookAt(look);
    camera.updateMatrixWorld();
    const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0);
    const up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
    const tv = Math.tan((camera.fov * Math.PI) / 360);
    const th = tv * camera.aspect;
    let dist = 0;
    const v = new THREE.Vector3();
    for (const x of [-W / 2 - 0.2, W / 2 + 0.2])
      for (const z of [-D / 2 - 0.2, D / 2 + 0.9])
        for (const y of [-0.1, z < 0 ? H : 2.1]) {
          v.set(x, y, z).sub(look);
          const f = v.dot(dir);
          dist = Math.max(dist, f + Math.abs(v.dot(right)) / th, f + Math.abs(v.dot(up)) / tv);
        }
    camera.position.copy(dir).multiplyScalar(dist * 1.04).add(look);
    camera.lookAt(look);
  }

  function tick() {
    raf = 0;
    if (dead || !active) return;
    const now = performance.now();
    let busy = false;
    layers.forEach((g, k) => {
      const t = Math.min(1, Math.max(0, (now - born - k * 160) / 520));
      const e = 1 - Math.pow(1 - t, 3);
      g.scale.y = Math.max(0.001, e);
      g.visible = t > 0;
      if (t < 1) busy = true;
    });
    if (Math.abs(target - az) > 0.0008) {
      az += (target - az) * (opts.still ? 1 : 0.09);
      busy = true;
    }
    walls.forEach((w) => {
      const h = w.hide(az);
      if (w.mesh.visible === h) renderer.shadowMap.needsUpdate = true;
      w.mesh.visible = !h;
      w.low.visible = h;
    });
    if (busy) renderer.shadowMap.needsUpdate = true;
    frameCamera();
    renderer.render(scene, camera);
    if (busy) kick();
  }
  function kick() {
    if (!raf && !dead && active) {
      renderer.shadowMap.needsUpdate = true;
      raf = requestAnimationFrame(tick);
    }
  }
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    kick();
  }

  const turn = (rad: number) => {
    target = Math.min(1.35, Math.max(-1.35, target + rad));
    kick();
  };
  // 옆으로 끌면 돌아간다. 위아래로 밀면 페이지가 그대로 내려간다(touch-action: pan-y).
  let px: number | null = null;
  const down = (e: PointerEvent) => {
    px = e.clientX;
    canvas.setPointerCapture?.(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (px === null) return;
    turn(-(e.clientX - px) * 0.007);
    px = e.clientX;
  };
  const up = () => {
    px = null;
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);

  resize();
  return {
    setPlan,
    resize,
    turn,
    setActive(on) {
      active = on;
      if (on) kick();
    },
    dispose() {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      clear();
      renderer.dispose();
    },
  };
}
