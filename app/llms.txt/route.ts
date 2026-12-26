import { site } from "@/lib/site";
import { getAllInsights } from "@/lib/insights";
import { INDUSTRIES } from "@/lib/industries";
import { PLAN_PAGES } from "@/lib/plan-pages";
import { PORTFOLIO, caseTitle, portfolioMeta } from "@/lib/portfolio";

// llms.txt — AI 답변엔진(ChatGPT·Claude·Perplexity 등)이 사이트를 한눈에 파악하게 하는 안내 파일.
// 사이트맵처럼 주소만 나열하지 않고, 페이지마다 한 줄 설명을 붙여 "어떤 질문에 어느 글을 인용할지" 알려 준다.
// 예약 글이 공개되면 목록에 들어오도록 6시간마다 다시 만든다.
export const revalidate = 21600;

export function GET() {
  const insights = getAllInsights();
  const lines: string[] = [
    `# ${site.brandNameKo} (${site.business.name})`,
    "",
    `> ${site.description}`,
    "",
    "브랜드각은 카페·식당·뷰티·리테일 매장의 인테리어 디자인과 시공을 합니다. 시공은 실내건축공사업 등록 업체 (주)디자인드비가 맡고, 국가공인 경영지도사가 상담합니다.",
    "직접 시공한 매장: Bath & Body Works(신세계 센텀시티·파르나스몰·AK 홍대), THE SIENA(롯데 잠실·신세계 강남), Yellow Basket(가로수길), Mofun(용산 아이파크몰).",
    "매장 창업과 인테리어 실무 정보를 한국어로 제공합니다.",
    `상담 신청: ${site.url}/#apply · 전화: ${site.business.phone}`,
    "",
    "## 핵심 페이지",
    "",
    `- [홈](${site.url}/): 시공 사례와 인테리어 상담 신청`,
    `- [시공 사례](${site.url}/portfolio): (주)디자인드비가 직접 시공한 매장 사진과 평수·연도`,
    `- [서비스](${site.url}/service): 매장 인테리어 디자인·시공. 상담부터 디자인, 시공까지 한 팀이 잇는 진행 순서`,
    `- [1분 컨셉 진단](${site.url}/diagnosis): 준비 단계를 스스로 점검하는 진단`,
    `- [컨셉 보드](${site.url}/concepts): 업종별 공간 컨셉 예시`,
    `- [회사 소개](${site.url}/company): 팀, 원칙, 사업자 정보`,
    `- [인사이트](${site.url}/insights): 매장 인테리어·창업 실무 글 전체 목록`,
    "",
    "## 평수별 매장 배치 (도면·좌석 수)",
    "",
    `- [평수별 매장 배치 3D 미리보기](${site.url}/plan): 업종과 8~40평을 고르면 예시 배치와 좌석 수를 보여 주는 무료 도구`,
    ...PLAN_PAGES.map((p) => `- [${p.h1}](${site.url}${p.path}): ${p.description}`),
    "",
    "## 시공 사례",
    "",
    ...PORTFOLIO.map((p) => `- [${caseTitle(p)}](${site.url}/portfolio/${p.slug}): ${portfolioMeta(p)}. ${p.line}`),
    "",
    "## 업종별 안내",
    "",
    ...INDUSTRIES.map(
      (i) => `- [${i.keyword}](${site.url}/interior/${i.slug}): ${i.headline} — ${i.lead}`
    ),
    "",
    "## 인사이트 글",
    "",
    ...insights.map(
      (p) => `- [${p.title}](${site.url}/insights/${p.slug}): ${p.description}`
    ),
    "",
    "## 참고",
    "",
    `- [사이트맵](${site.url}/sitemap.xml)`,
    "- 글의 숫자·제도는 작성 시점 기준이며 확인된 공식 출처만 씁니다. 지어낸 실적·후기는 없습니다.",
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=21600",
    },
  });
}
