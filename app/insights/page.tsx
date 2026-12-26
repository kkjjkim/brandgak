import type { Metadata } from "next";
import { Section } from "@/components/section";
import { PageHero } from "@/components/page-hero";
import { CtaSection } from "@/components/cta-section";
import { InsightList } from "@/components/insight-list";
import { JsonLd } from "@/components/json-ld";
import { blogLd, breadcrumbLd, pageMeta } from "@/lib/seo";
import Link from "next/link";
import { getAllInsights } from "@/lib/insights";
import { INSIGHT_TOPICS } from "@/lib/insight-topics";

// 예약 글이 날짜가 되면 나타나도록 6시간마다 다시 만든다.
export const revalidate = 21600;

// 2026-12-12: 제목이 "인사이트" 한 낱말이라 검색 결과에서 무슨 글 모음인지 알 수 없었다 → 주제를 제목에.
export const metadata: Metadata = pageMeta({
  title: "매장 인테리어 인사이트 — 순서·인허가·설비·디자인 실무 글",
  description:
    "카페·식당·뷰티·리테일 매장 인테리어의 순서, 인허가, 설비, 디자인을 현장 기준으로 정리한 글 모음입니다. 매장을 준비하는 사장님이 계약 전에 확인할 것을 주제별로 찾아보세요.",
  path: "/insights",
});

export default function InsightsPage() {
  const posts = getAllInsights();

  // 주제별 묶음 — 공개된 글만, 묶음에 없는 글은 "그 밖의 글"로.
  const bySlug = new Map(posts.map((p) => [p.slug, p]));
  const grouped = new Set<string>();
  const topics = INSIGHT_TOPICS.map((t) => ({
    title: t.title,
    lead: t.lead,
    posts: t.slugs.flatMap((slug) => {
      const p = bySlug.get(slug);
      if (!p) return [];
      grouped.add(slug);
      return [p];
    }),
  })).filter((t) => t.posts.length > 0);
  const rest = posts.filter((p) => !grouped.has(p.slug));
  if (rest.length > 0) {
    topics.push({ title: "그 밖의 글", lead: "", posts: rest });
  }

  return (
    <>
      <JsonLd data={blogLd(posts)} />
      <JsonLd data={breadcrumbLd([{ name: "인사이트", path: "/insights" }])} />

      <PageHero
        eyebrow="인사이트"
        title="장사가 되는 공간의 원리"
        subtitle="창업·브랜드·공간 디자인·인테리어. 현장에서 통한 이야기를 나눕니다."
      />

      <Section>
        {/* 카드에 쓰는 값만 넘긴다 — 글마다 요약·질문답까지 실려 페이지가 630KB 였다(2026-12-26). */}
        <InsightList
          posts={posts.map(({ slug, cover, title, category, description }) => ({ slug, cover, title, category, description }))}
        />
      </Section>

      {/* 주제별로 찾기 — 날짜순 카드 아래에 같은 주제의 글을 글자 링크로 모아 둔다(2026-12-12). */}
      <section className="border-t border-border bg-secondary/30 py-16 md:py-24">
        <div className="container max-w-5xl">
          <h2 className="font-display text-2xl font-semibold text-foreground md:text-[1.9rem]">
            주제별로 찾기
          </h2>
          <div className="mt-10 space-y-10">
            {topics.map((t) => (
              <div key={t.title}>
                <h3 className="text-lg font-bold text-foreground">{t.title}</h3>
                {t.lead && (
                  <p className="mt-1 text-sm text-foreground/60">{t.lead}</p>
                )}
                <ul className="mt-4 grid gap-x-8 gap-y-2.5 text-[0.95rem] leading-snug sm:grid-cols-2">
                  {t.posts.map((p) => (
                    <li key={p.slug}>
                      <Link
                        href={`/insights/${p.slug}`}
                        className="text-foreground/80 underline-offset-4 hover:text-primary hover:underline"
                      >
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaSection />
    </>
  );
}
