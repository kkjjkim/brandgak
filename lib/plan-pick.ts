// 배치 미리보기에서 고른 값(업종·평수·모양·분위기)을 상담 폼으로 넘긴다 — 같은 걸 두 번 묻지 않게.
// 개인정보가 아니라 선택값만 담고, 이 탭을 닫으면 사라진다(sessionStorage).
import { BIZ, MAX_P, MIN_P, makePlan, planCount, sizeChip, type Biz, type Shape } from "@/lib/plan";

export type PlanTone = "wood" | "white" | "dark";
export const TONE_LABEL: Record<PlanTone, string> = { wood: "밝은 원목", white: "흰색·스틸", dark: "짙은 색" };
export type PlanPick = { biz: Biz; pyeong: number; shape: Shape; tone: PlanTone };

const KEY = "bg_plan_pick";
export const PICK_EVENT = "bg:plan-pick";

export function savePick(p: PlanPick) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* 저장이 막힌 브라우저 — 같은 페이지 폼에는 이벤트로 전해진다 */
  }
  window.dispatchEvent(new CustomEvent(PICK_EVENT, { detail: p }));
}

export function clearPick() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* 무시 */
  }
}

export function readPick(raw?: unknown): PlanPick | null {
  try {
    const v = (raw ?? JSON.parse(sessionStorage.getItem(KEY) || "null")) as Partial<PlanPick> | null;
    if (!v || !BIZ.some((b) => b.id === v.biz) || !v.tone || !(v.tone in TONE_LABEL)) return null;
    const pyeong = Math.round(Number(v.pyeong));
    if (!(pyeong >= MIN_P && pyeong <= MAX_P)) return null;
    return { biz: v.biz as Biz, pyeong, shape: v.shape === "deep" ? "deep" : "wide", tone: v.tone };
  } catch {
    return null;
  }
}

export const shapeLabel = (s: Shape) => (s === "wide" ? "가로로 넓은 매장" : "안으로 깊은 매장");

export function pickLine(p: PlanPick) {
  const biz = BIZ.find((b) => b.id === p.biz)!;
  return `${biz.name} ${p.pyeong}평 · ${shapeLabel(p.shape)} · ${planCount(makePlan(p.biz, p.pyeong, p.shape))} · ${TONE_LABEL[p.tone]}`;
}

export function pickForm(p: PlanPick) {
  return { industry: BIZ.find((b) => b.id === p.biz)!.form as string, size: sizeChip(p.pyeong) };
}
