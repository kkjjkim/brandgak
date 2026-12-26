import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { getAllInsights } from "@/lib/insights";
import { INDUSTRIES } from "@/lib/industries";
import { PLAN_PAGES } from "@/lib/plan-pages";
import { PORTFOLIO } from "@/lib/portfolio";
import { PAGES_UPDATED } from "@/lib/page-updates";

// 예약 글이 날짜가 되면 나타나도록 6시간마다 다시 만든다.
export const revalidate = 21600;

// 검색엔진에 전달할 페이지 목록. /complete(신청 완료)는 색인 제외라 넣지 않는다.
export default function sitemap(): MetadataRoute.Sitemap {
  const routes = ["", "/portfolio", "/plan", "/diagnosis", "/service", "/concepts", "/insights", "/company", "/privacy"];
  const staticPages: MetadataRoute.Sitemap = routes.map((path) => ({
    url: `${site.url}${path}`,
    ...(["", "/portfolio", "/plan"].includes(path) ? { lastModified: PAGES_UPDATED } : {}),
    changeFrequency: "monthly",
    priority: path === "" ? 1 : path === "/diagnosis" ? 0.9 : 0.8,
  }));

  const insightPages: MetadataRoute.Sitemap = getAllInsights().map((p) => ({
    url: `${site.url}/insights/${p.slug}`,
    lastModified: p.updated || undefined,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  // 업종별 랜딩 — 상담을 받는 페이지라 글보다 가중치를 높게 둔다.
  const industryPages: MetadataRoute.Sitemap = INDUSTRIES.map((i) => ({
    url: `${site.url}/interior/${i.slug}`,
    lastModified: PAGES_UPDATED,
    changeFrequency: "monthly",
    priority: 0.85,
  }));

  const planPages: MetadataRoute.Sitemap = PLAN_PAGES.map((p) => ({
    url: `${site.url}${p.path}`,
    lastModified: PAGES_UPDATED,
    changeFrequency: "monthly",
    priority: 0.9,
  }));

  const casePages: MetadataRoute.Sitemap = PORTFOLIO.map((p) => ({
    url: `${site.url}/portfolio/${p.slug}`,
    lastModified: PAGES_UPDATED,
    changeFrequency: "yearly",
    priority: 0.7,
  }));

  return [...staticPages, ...planPages, ...industryPages, ...casePages, ...insightPages];
}
