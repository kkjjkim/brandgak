import Link from "next/link";
import { PlanSvg } from "@/components/planner/plan-svg";
import { INDUSTRIES } from "@/lib/industries";
import { makePlan, planCount } from "@/lib/plan";
import { PLAN_PAGES } from "@/lib/plan-pages";

// 글 → 평수별 배치·업종 안내로 잇는 자리(2026-12-26).
// 왜: 글 80여 편이 업종 페이지를 거의 가리키지 않아 검색엔진이 그 페이지들을 중요하게 보지 않았다.
// 업종이 맞는 글에만 붙인다. 상관없는 글에 같은 링크를 다 붙이면 읽는 사람에게도 검색에도 도움이 안 된다.
export function InsightPlanCard({ slug }: { slug: string }) {
  const industry = INDUSTRIES.find((i) => i.insightSlugs.includes(slug) && i.plan) ?? INDUSTRIES.find((i) => i.insightSlugs.includes(slug));
  const page = PLAN_PAGES.find((p) => p.reads.includes(slug)) ?? PLAN_PAGES.find((p) => p.biz === industry?.plan?.biz);
  if (!page && !industry) return null;
  const plan = page && makePlan(page.biz, 15, "deep");
  return (
    <aside className="mx-auto my-12 flex max-w-2xl items-center gap-6 border-y border-border py-7 md:gap-8" aria-label="평수별 배치와 업종 안내">
      {page && plan && (
        <Link href={page.path} className="block w-[116px] shrink-0 md:w-[150px]" data-cta="insight_plan_image">
          <PlanSvg plan={plan} title={`15평 ${page.name} 평면도 예시`} className="block w-full" />
        </Link>
      )}
      <div>
        {page && plan && (
          <>
            <p className="text-[17px] font-bold leading-snug tracking-[-0.02em]">내 평수에는 얼마나 들어갈까요?</p>
            <p className="mt-1 text-[14px] leading-[1.7] text-[#555]">
              평수를 고르면 {page.name} 배치가 3D로 그려집니다. 15평이면 {planCount(plan)}.
            </p>
            <Link href={page.path} className="mt-2 block py-1.5 text-[14px] underline underline-offset-4" data-cta="insight_plan">
              {page.h1} 보기
            </Link>
          </>
        )}
        {industry && (
          <Link href={`/interior/${industry.slug}`} className="block py-1.5 text-[14px] underline underline-offset-4" data-cta="insight_interior">
            {industry.keyword} 안내
          </Link>
        )}
      </div>
    </aside>
  );
}
