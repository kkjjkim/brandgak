import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { Section, Eyebrow } from "@/components/section";
import { JsonLd } from "@/components/json-ld";
import { ApplyForm } from "@/components/home/apply-form";
import { Planner } from "@/components/planner/planner";
import { getPlanPage } from "@/lib/plan-pages";
import { PORTFOLIO } from "@/lib/portfolio";
import { PortfolioCard } from "@/components/portfolio-card";
import { breadcrumbLd, faqLd, pageMeta } from "@/lib/seo";
import { INDUSTRIES, getIndustry } from "@/lib/industries";
import { getAllInsights } from "@/lib/insights";
import { site } from "@/lib/site";

// 예약 글이 날짜가 되면 나타나도록 6시간마다 다시 만든다.
export const revalidate = 21600;

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ industry: i.slug }));
}

export function generateMetadata({
  params,
}: {
  params: { industry: string };
}): Metadata {
  const ind = getIndustry(params.industry);
  if (!ind) return {};
  // 검색어를 타이틀 맨 앞에 둔다 — 네이버 웹사이트 컬렉션이 정확한 문구로 잡는다.
  return pageMeta({
    title: `${ind.keyword} 디자인·시공 — ${ind.headline}`,
    description: ind.lead,
    path: `/interior/${ind.slug}`,
    image: ind.plan ? `/og-plan-${ind.plan.biz}.jpg` : undefined,
    keywords: ind.keywords,
  });
}

export default function IndustryPage({
  params,
}: {
  params: { industry: string };
}) {
  const ind = getIndustry(params.industry);
  if (!ind) notFound();

  const posts = getAllInsights();
  const reads = ind.insightSlugs
    .map((s) => posts.find((p) => p.slug === s))
    .filter(Boolean);

  const planPage = ind.plan ? getPlanPage(ind.plan.biz) : null;

  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: ind.keyword, path: `/interior/${ind.slug}` },
        ])}
      />
      <JsonLd data={faqLd(ind.faqs)} />

      {/* 2026-12-26: 큰 제목에 검색어가 없었다("카페와 기준이 다릅니다") → 업종 이름을 제목으로, 그 문장은 아래로.
          만든 그림 대신 그 업종 크기의 3D 배치를 바로 보여 준다. */}
      <section className="container pb-14 pt-28 md:pb-20 md:pt-40">
        <h1 className="text-[27px] font-bold leading-[1.35] tracking-[-0.03em] md:text-[44px]">{ind.keyword} 디자인·시공</h1>
        <p className="mt-3 text-[17px] font-bold leading-[1.6] md:text-[20px]">{ind.headline}</p>
        <p className="mt-2 max-w-2xl text-[15px] leading-[1.8] text-[#333] md:text-[16px]">{ind.lead}</p>
        {ind.plan && (
          <div className="mt-9 md:mt-14">
            <Planner biz={ind.plan.biz} pyeong={ind.plan.pyeong} lockBiz place="interior" />
            {planPage && (
              <Link href={planPage.path} className="mt-4 inline-block py-2 text-[14px] underline underline-offset-4">
                {planPage.h1} 보기
              </Link>
            )}
          </div>
        )}
      </section>

      {/* 이 업종에서 공간이 하는 일 */}
      <Section>
        <div className="mx-auto max-w-3xl">
          <Eyebrow>이 업종의 원리</Eyebrow>
          <h2 className="mt-6 font-display text-3xl font-semibold leading-snug md:text-4xl">
            {ind.shortName}에서 공간이 하는 일
          </h2>

          <div className="mt-12 grid gap-10">
            {ind.principle.map((p, i) => (
              <div key={i} className="border-l-2 border-primary/40 pl-6 md:pl-8">
                <h3 className="font-display text-xl font-semibold md:text-2xl">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-muted-foreground">
                  {p.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      {/* 자주 나오는 실수 */}
      <Section tone="muted">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-display text-2xl font-semibold leading-snug md:text-3xl">
            이 업종에서 자주 나오는 실수
          </h2>
          <ul className="mt-8 grid gap-5">
            {ind.mistakes.map((m, i) => (
              <li key={i} className="flex gap-3">
                <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden />
                <span className="leading-relaxed">{m}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-muted-foreground">
            전부 공사가 끝난 뒤에는 고치기 어렵거나, 고치려면 다시 뜯어야 하는
            것들입니다. 도면 단계에서 짚으면 비용이 들지 않습니다.
          </p>
        </div>
      </Section>

      {/* 우리 방식 */}
      <Section>
        <div className="mx-auto max-w-3xl">
          <Eyebrow>브랜드각이 하는 방식</Eyebrow>
          <h2 className="mt-6 font-display text-3xl font-semibold leading-snug md:text-4xl">
            공사보다 먼저, 되는 장사인지부터
          </h2>
          <p className="mt-6 leading-relaxed text-muted-foreground">
            사업·브랜드는 국가공인 경영지도사가 먼저 잡고, 공간 설계와 시공은
            백화점·대형 쇼핑몰 브랜드 매장을 시공해 온 팀이 맡습니다. 컨설팅 따로
            시공 따로가 아니라 한 테이블에서 이어집니다.
          </p>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            컨셉 없이 공사부터 시작하면 큰 돈을 써도 어디서 본 듯한 가게가 되기
            쉽습니다. 먼저 방향을 잡아야 헛돈을 줄이고 더 오래갑니다.
          </p>

          <div className="mt-10">
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-2 font-medium text-primary underline-offset-4 hover:underline"
            >
              직접 시공한 매장 보기 →
            </Link>
          </div>
        </div>
      </Section>

      {/* 실제 시공 사진 */}
      <Section tone="muted">
        <h2 className="font-display text-2xl font-semibold leading-snug md:text-3xl">직접 시공한 매장</h2>
        <ul className="mt-8 grid gap-y-[34px] md:grid-cols-3 md:gap-x-6">
          {PORTFOLIO.slice(0, 3).map((p) => (
            <li key={p.slug}>
              <PortfolioCard item={p} sizes="(min-width: 768px) 33vw, 100vw" />
            </li>
          ))}
        </ul>
        <Link href="/portfolio" className="mt-6 inline-block py-2 text-[14px] underline underline-offset-4">
          시공 사례 전체 보기
        </Link>
      </Section>

      {/* 이어 읽을 글 */}
      {reads.length > 0 && (
        <Section>
          <div className="mx-auto max-w-3xl">
            <h2 className="font-display text-2xl font-semibold leading-snug md:text-3xl">
              먼저 읽어두면 좋은 글
            </h2>
            <ul className="mt-8 grid gap-6">
              {reads.map((p) => (
                <li key={p!.slug}>
                  <Link href={`/insights/${p!.slug}`} className="group block">
                    <span className="font-medium underline-offset-4 group-hover:text-primary group-hover:underline">
                      {p!.title}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                      {p!.description}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Section>
      )}

      {/* 자주 묻는 질문 */}
      <Section tone="muted">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-display text-2xl font-semibold leading-snug md:text-3xl">
            자주 묻는 질문
          </h2>
          <dl className="mt-8 grid gap-8">
            {ind.faqs.map((f, i) => (
              <div key={i}>
                <dt className="font-medium">{f.q}</dt>
                <dd className="mt-2 leading-relaxed text-muted-foreground">
                  {f.a}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      {/* 상담 — 업종은 이미 채워둔다 */}
      <Section id="apply">
        <div className="mx-auto max-w-2xl">
          <Eyebrow>인테리어 상담</Eyebrow>
          <h2 className="mt-6 font-display text-3xl font-semibold leading-snug md:text-4xl">
            {ind.keyword}, 도면 전에 같이 보시죠
          </h2>
          <p className="mt-5 leading-relaxed text-muted-foreground">
            업종과 평수, 공사 시작 시기만 알려주세요. 그 매장에 맞는 디자인
            방향과 진행 순서를 상담에서 같이 잡습니다. 상담은 무료입니다.
          </p>

          <div className="mt-10">
            <ApplyForm industry={ind.formIndustry} />
          </div>
        </div>
      </Section>
    </>
  );
}
