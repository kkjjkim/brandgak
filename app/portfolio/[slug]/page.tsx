import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { PortfolioCard } from "@/components/portfolio-card";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { getAllInsights } from "@/lib/insights";
import { BUILDER, PORTFOLIO, caseTitle, getCase, portfolioImage } from "@/lib/portfolio";
import { CTA_LABEL, site } from "@/lib/site";

// 시공 사례 낱장 (2026-12-26). 예전에는 매장 8곳이 한 페이지에만 있어서
// "백화점 매장 인테리어"·"팝업스토어 시공"처럼 실제 사례를 찾는 검색에 걸릴 주소가 하나도 없었다.
export const revalidate = 21600;
export const dynamicParams = false;

export function generateStaticParams() {
  return PORTFOLIO.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = getCase(params.slug);
  if (!p) return {};
  return pageMeta({
    title: `${caseTitle(p)} 인테리어 시공 사례 — ${p.pyeong}평, ${p.year}년`,
    description: `${p.line} ${p.place} ${p.pyeong}평 ${p.kind}, ${p.year}년 ${BUILDER} 시공.`,
    path: `/portfolio/${p.slug}`,
    image: `/portfolio/${p.photo}-1600.webp`,
  });
}

export default function CasePage({ params }: { params: { slug: string } }) {
  const p = getCase(params.slug);
  if (!p) notFound();
  const name = caseTitle(p);
  const photos = [p.photo, ...(p.morePhotos ?? [])];
  const posts = getAllInsights();
  const reads = p.reads.flatMap((s) => posts.find((x) => x.slug === s) ?? []);
  const at = PORTFOLIO.indexOf(p);
  const others = [1, 2, 3].map((n) => PORTFOLIO[(at + n) % PORTFOLIO.length]);
  const P = "text-[15px] leading-[1.8] text-[#333] md:text-[16px]";
  const H2 = "text-[20px] font-bold tracking-[-0.02em] md:text-[26px]";

  return (
    <>
      <JsonLd
        data={breadcrumbLd([
          { name: "시공 사례", path: "/portfolio" },
          { name, path: `/portfolio/${p.slug}` },
        ])}
      />
      {photos.map((photo) => (
        <JsonLd
          key={photo}
          data={{
            "@context": "https://schema.org",
            "@type": "ImageObject",
            contentUrl: `${site.url}/portfolio/${photo}-1600.webp`,
            name: `${name} 인테리어`,
            caption: p.line,
            creditText: BUILDER,
          }}
        />
      ))}

      <article>
        <section className="pt-16 md:pt-20">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={portfolioImage(p.photo).src}
            srcSet={portfolioImage(p.photo).srcSet}
            sizes="100vw"
            alt={`${name} 인테리어. ${p.line}`}
            fetchPriority="high"
            className="block aspect-[4/3] w-full object-cover md:aspect-auto md:h-[72vh]"
          />
          <div className="container pt-7 md:pt-14">
            <p className="mb-2 text-[13px] text-[#666]">
              <Link href="/portfolio" className="underline-offset-4 hover:underline">
                시공 사례
              </Link>
            </p>
            <h1 className="text-[25px] font-bold leading-[1.4] tracking-[-0.03em] md:text-[40px]">
              {p.brand}
              <br />
              {p.place} {p.kind} 인테리어
            </h1>
          </div>
        </section>

        <section className="container mt-8 grid gap-10 md:mt-12 md:grid-cols-[minmax(0,1fr)_280px] md:gap-16">
          <div className="max-w-2xl">
            <p className="text-[17px] font-bold leading-[1.7] md:text-[19px]">{p.line}</p>
            {p.detail.map((t) => (
              <p key={t} className={`mt-5 ${P}`}>
                {t}
              </p>
            ))}
          </div>
          <dl className="grid content-start gap-3 border-t border-border pt-5 text-[14px]">
            {[
              ["종류", p.kind],
              ["위치", p.place],
              ["크기", `${p.pyeong}평 (약 ${Math.round(p.pyeong * 3.3058)}㎡)`],
              ["시공 연도", `${p.year}년`],
              ["시공", BUILDER],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-4">
                <dt className="w-20 shrink-0 text-[#777]">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {(p.morePhotos ?? []).map((photo) => (
          <section key={photo} className="container mt-12 md:mt-20">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portfolioImage(photo).src}
              srcSet={portfolioImage(photo).srcSet}
              sizes="(min-width: 768px) 1160px, 100vw"
              alt={`${name} 안쪽 모습`}
              loading="lazy"
              className="block w-full bg-secondary"
            />
          </section>
        ))}
      </article>

      <section className="container mt-12 md:mt-20">
        <div className="border-t border-border pt-8 md:flex md:items-end md:justify-between md:pt-12">
          <div className="max-w-xl">
            <h2 className={H2}>{p.pyeong}평이면 어느 정도 크기일까요?</h2>
            <p className={`mt-3 ${P}`}>평수를 고르면 진열대와 계산대, 통로가 들어간 매장이 3D로 그려집니다.</p>
            <Link href="/plan/retail" className="mt-4 inline-block py-2 text-[14px] underline underline-offset-4">
              옷·소품 매장 3D 배치 보기
            </Link>
          </div>
          <div className="mt-6 md:mt-0 md:w-80">
            <Link
              href="/#apply"
              data-cta="case_apply"
              className="block bg-primary py-[15px] text-center text-[15px] font-semibold text-primary-foreground hover:bg-primary/85"
            >
              {CTA_LABEL}
            </Link>
            <p className="mt-2 text-center text-[13px] text-muted-foreground">상담은 무료입니다.</p>
          </div>
        </div>
      </section>

      {reads.length > 0 && (
        <section className="container mt-12 md:mt-20">
          <div className="max-w-2xl border-t border-border pt-8 md:pt-12">
            <h2 className={H2}>비슷한 매장을 준비한다면</h2>
            <ul className="mt-4 grid gap-1">
              {reads.map((r) => (
                <li key={r.slug}>
                  <Link href={`/insights/${r.slug}`} className="block py-2 text-[15px] leading-snug underline-offset-4 hover:underline">
                    {r.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="container mt-12 md:mt-20">
        <div className="border-t border-border pt-8 md:pt-12">
          <h2 className={H2}>다른 시공 사례</h2>
          <ul className="mt-6 grid gap-y-[34px] md:grid-cols-3 md:gap-x-6">
            {others.map((o) => (
              <li key={o.slug}>
                <PortfolioCard item={o} sizes="(min-width: 768px) 33vw, 100vw" />
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
