import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ApplyForm } from "@/components/home/apply-form";
import { JsonLd } from "@/components/json-ld";
import { Planner } from "@/components/planner/planner";
import { PlanSvg } from "@/components/planner/plan-svg";
import { BIZ, makePlan, planCount } from "@/lib/plan";
import { PLAN_PAGES, PLAN_SIZES, getPlanPage } from "@/lib/plan-pages";
import { getAllInsights } from "@/lib/insights";
import { breadcrumbLd, faqLd, pageMeta } from "@/lib/seo";

export const revalidate = 21600;
export const dynamicParams = false;

export function generateStaticParams() {
  return PLAN_PAGES.map((p) => ({ biz: p.biz }));
}

export function generateMetadata({ params }: { params: { biz: string } }): Metadata {
  const page = getPlanPage(params.biz);
  if (!page) return {};
  return pageMeta({
    title: page.title,
    description: page.description,
    path: page.path,
    image: `/og-plan-${page.biz}.jpg`,
    keywords: page.keywords,
  });
}

const P = "text-[15px] leading-[1.85] text-[#333] md:text-[16px]";
const H2 = "text-[20px] font-bold tracking-[-0.02em] md:text-[26px]";

export default function PlanBizPage({ params }: { params: { biz: string } }) {
  const page = getPlanPage(params.biz);
  if (!page) notFound();
  const posts = getAllInsights();
  const reads = page.reads.flatMap((s) => posts.find((x) => x.slug === s) ?? []);
  const form = BIZ.find((b) => b.id === page.biz)!.form;

  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "평수별 매장 배치", path: "/plan" },
          { name: page.h1, path: page.path },
        ])}
      />
      <JsonLd data={faqLd(page.faqs)} />

      <section className="container pt-24 md:pt-36">
        <p className="mb-2 text-[13px] text-[#666]">
          <Link href="/plan" className="underline-offset-4 hover:underline">
            평수별 매장 배치
          </Link>
        </p>
        <h1 className="text-[25px] font-bold leading-[1.4] tracking-[-0.03em] md:text-[40px]">{page.h1}</h1>
        <p className={`mb-7 mt-2 max-w-2xl md:mb-10 ${P}`}>{page.lead}</p>
        <Planner biz={page.biz} pyeong={page.biz === "cafe" ? 10 : 20} lockBiz place="plan" />
      </section>

      {/* 평수별 도면 — 서버에서 그린 그림과 글이라 검색엔진이 그대로 읽는다 */}
      {PLAN_SIZES.map((n) => {
        const deep = makePlan(page.biz, n, "deep");
        const wide = makePlan(page.biz, n, "wide");
        return (
          <section key={n} id={`p${n}`} className="container mt-14 scroll-mt-20 md:mt-24">
            <div className="border-t border-border pt-8 md:pt-12">
              <h2 className={H2}>
                {n}평 {page.drawing}
              </h2>
              <div className="mt-5 md:grid md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-14">
                <p className={P}>{page.note[n](deep, wide)}</p>
                <div className="mt-7 grid grid-cols-2 items-end gap-5 md:mt-0 md:gap-8">
                  {[deep, wide].map((plan) => (
                    <figure key={plan.shape} className="m-0">
                      <PlanSvg
                        plan={plan}
                        title={`${n}평 ${page.drawing} 예시, ${plan.shape === "deep" ? "안으로 깊은" : "가로로 넓은"} 매장, ${planCount(plan)}`}
                        className="block max-h-[420px] w-full"
                      />
                      <figcaption className="mt-2 text-[13px] leading-[1.6] text-[#555]">
                        {plan.shape === "deep" ? "안으로 깊은 매장" : "가로로 넓은 매장"}
                        <br />
                        <b className="text-foreground">{planCount(plan)}</b>
                      </figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}

      <section className="container mt-14 md:mt-24">
        <div className="grid gap-12 border-t border-border pt-8 md:grid-cols-2 md:gap-16 md:pt-12">
          <div>
            <h2 className={H2}>이 도면은 이렇게 그렸습니다</h2>
            <ul className={`mt-4 list-disc space-y-2 pl-5 ${P}`}>
              {page.rules.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <p className="mt-4 text-[14px] leading-[1.8] text-[#555]">
              법으로 정한 치수가 아니라 흔히 쓰는 범위입니다. 근거는{" "}
              <Link href="/insights/cafe-bar-table-dimensions" className="underline underline-offset-4">
                테이블 간격과 통로 폭
              </Link>{" "}
              글에 정리했습니다.
            </p>
          </div>
          <div>
            <h2 className={H2}>이럴 때는 달라집니다</h2>
            <ul className={`mt-4 list-disc space-y-2 pl-5 ${P}`}>
              {page.swap.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="container mt-14 md:mt-24">
        <div className="max-w-2xl border-t border-border pt-8 md:pt-12">
          <h2 className={H2}>자주 묻는 질문</h2>
          <dl className="mt-5 grid gap-7">
            {page.faqs.map((f) => (
              <div key={f.q}>
                <dt className="text-[16px] font-bold">{f.q}</dt>
                <dd className={`mt-1.5 ${P}`}>{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container mt-14 md:mt-24">
        <div className="max-w-2xl border-t border-border pt-8 md:pt-12">
          <h2 className={H2}>이어서 볼 것</h2>
          <ul className="mt-4 grid gap-1 text-[15px] leading-snug">
            {[
              { href: page.interior.href, label: page.interior.label },
              ...reads.map((r) => ({ href: `/insights/${r.slug}`, label: r.title })),
              ...PLAN_PAGES.filter((o) => o.biz !== page.biz).map((o) => ({ href: o.path, label: o.h1 })),
            ].map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="block py-2 underline-offset-4 hover:underline">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="apply" className="container mt-14 scroll-mt-20 md:mt-24">
        <div className="max-w-2xl border-t border-border pt-8 md:pt-12">
          <h2 className="mb-[18px] text-[20px] font-bold tracking-[-0.02em] md:text-[28px]">어떤 매장을 준비하세요?</h2>
          <ApplyForm industry={form} />
        </div>
      </section>
    </>
  );
}
