import type { Metadata } from "next";
import Link from "next/link";
import { ApplyForm } from "@/components/home/apply-form";
import { JsonLd } from "@/components/json-ld";
import { Planner } from "@/components/planner/planner";
import { PlanSvg } from "@/components/planner/plan-svg";
import { makePlan, planCount } from "@/lib/plan";
import { PLAN_PAGES } from "@/lib/plan-pages";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

const TITLE = "평수별 매장 배치 3D 미리보기 — 카페·식당·미용실·옷가게 도면 예시";
const DESC =
  "업종과 평수(8~40평)를 고르면 좌석·통로·주방까지 넣은 매장이 3D와 평면도로 바로 그려집니다. 가입 없이 무료. 10평, 15평, 20평, 30평 가게가 어느 정도 크기인지 계약 전에 가늠해 보세요.";

export const metadata: Metadata = pageMeta({
  title: TITLE,
  description: DESC,
  path: "/plan",
  image: "/og-plan.jpg",
  keywords: ["평수별 매장 도면", "매장 배치도", "3D 인테리어 시뮬레이션", "가게 평면도", "10평 매장 크기", "20평 매장 크기"],
});

export default function PlanHub() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "평수별 매장 배치", path: "/plan" }])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebApplication",
          name: "평수별 매장 배치 3D 미리보기",
          url: `${site.url}/plan`,
          description: DESC,
          applicationCategory: "DesignApplication",
          operatingSystem: "웹 브라우저",
          inLanguage: "ko-KR",
          isAccessibleForFree: true,
          offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
          publisher: { "@id": `${site.url}/#business` },
        }}
      />

      <section className="container pt-24 md:pt-36">
        <h1 className="text-[25px] font-bold leading-[1.4] tracking-[-0.03em] md:text-[40px]">평수별 매장 배치 3D 미리보기</h1>
        <p className="mb-7 mt-2 max-w-2xl text-[15px] leading-[1.8] text-[#333] md:mb-10 md:text-[16px]">
          업종과 평수를 고르면 그 크기의 매장이 바로 그려집니다. 좌석 수는 어림값이 아니라 도면에 놓인 의자를 센 숫자입니다.
        </p>
        <Planner place="plan" />
      </section>

      <section className="container mt-14 md:mt-24">
        <div className="border-t border-border pt-8 md:pt-12">
          <h2 className="text-[20px] font-bold tracking-[-0.02em] md:text-[26px]">업종마다 도면이 다릅니다</h2>
          <p className="mt-2 text-[15px] leading-[1.8] text-[#333]">같은 15평인데 안에 들어가는 것이 이렇게 다릅니다.</p>
          <ul className="mt-7 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4 md:gap-x-8">
            {PLAN_PAGES.map((p) => {
              const plan = makePlan(p.biz, 15, "deep");
              return (
                <li key={p.biz}>
                  <Link href={p.path} className="group block">
                    <PlanSvg plan={plan} title={`15평 ${p.name} 평면도 예시`} className="block w-full" />
                    <b className="mt-3 block text-[15px] font-bold underline-offset-4 group-hover:underline">{p.h1}</b>
                    <span className="mt-1 block text-[13px] leading-[1.6] text-[#666]">15평 · {planCount(plan)}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section id="apply" className="container mt-14 scroll-mt-20 md:mt-24">
        <div className="max-w-2xl border-t border-border pt-8 md:pt-12">
          <h2 className="mb-[18px] text-[20px] font-bold tracking-[-0.02em] md:text-[28px]">어떤 매장을 준비하세요?</h2>
          <ApplyForm />
        </div>
      </section>
    </>
  );
}
