import { INDUSTRIES } from "@/lib/industries";
import { PLAN_PAGES } from "@/lib/plan-pages";
import { PORTFOLIO } from "@/lib/portfolio";

// 글이 아닌 페이지(홈·시공 사례·평수별 배치·업종)를 마지막으로 크게 고친 날.
// 사이트맵의 수정일로 나가고, 그날과 다음 날 크론이 네이버·빙에 다시 읽으라고 알린다.
// 내용을 정말 바꿨을 때만 올린다 — 아무 때나 올리면 검색엔진이 이 날짜를 믿지 않는다.
export const PAGES_UPDATED = "2026-12-26";

export const updatedPaths = () => [
  "/",
  "/portfolio",
  "/plan",
  ...PLAN_PAGES.map((p) => p.path),
  ...INDUSTRIES.map((i) => `/interior/${i.slug}`),
  ...PORTFOLIO.map((p) => `/portfolio/${p.slug}`),
];
