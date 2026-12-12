import type { Metadata } from "next";
import { site } from "@/lib/site";

// 구조화 데이터(JSON-LD) 빌더 모음.
// 지어내지 않은 값만 쓴다 — 사업자 정보는 lib/site.ts 의 실제 값에서만 가져온다.

// 절대 URL(외부 이미지)은 그대로, 상대 경로만 사이트 도메인을 붙인다.
const abs = (path: string) =>
  path.startsWith("http") ? path : `${site.url}${path}`;

// 페이지별 메타 — 제목·설명·canonical 과 함께 공유 미리보기(OG·트위터)까지 그 페이지 값으로 맞춘다.
// Next 는 하위 페이지가 openGraph·twitter 를 주지 않으면 루트 값을 통째로 물려준다. 그래서 글·서비스·회사 페이지의
// og:url 이 전부 홈을 가리키고 트위터 카드 제목·그림이 사이트 기본값으로 나갔다(2026-12-12 점검, Ahrefs 62건).
// 카톡·문자 미리보기와 AI 답변엔진의 출처 카드가 이 값을 읽는다.
export function pageMeta(o: {
  title: string;
  description: string;
  path: string; // "/insights/slug" 꼴
  image?: string; // public 기준 경로. 없으면 사이트 기본 그림
  keywords?: string[];
  // 글(Article)일 때만 — 발행일·고친 날을 미리보기 정보에도 싣는다.
  article?: { publishedTime: string; modifiedTime: string };
}): Metadata {
  const image = o.image ?? site.ogImage;
  const shared = {
    title: o.title,
    description: o.description,
    url: o.path,
    siteName: site.brandNameKo,
    locale: "ko_KR",
    images: [{ url: image, alt: o.title }],
  };
  return {
    title: o.title,
    description: o.description,
    ...(o.keywords && o.keywords.length ? { keywords: o.keywords } : {}),
    alternates: {
      canonical: o.path,
      // 페이지가 alternates 를 주면 루트의 RSS 안내가 사라지므로 다시 넣는다.
      types: { "application/rss+xml": `${site.url}/feed.xml` },
    },
    openGraph: o.article
      ? {
          ...shared,
          type: "article",
          publishedTime: o.article.publishedTime,
          modifiedTime: o.article.modifiedTime,
        }
      : { ...shared, type: "website" },
    twitter: {
      card: "summary_large_image",
      title: o.title,
      description: o.description,
      images: [image],
    },
  };
}

// 로컬 비즈니스(+조직) — 상호·전화·주소·업종을 기계가 읽는 형식으로.
// 로컬 검색·지도·AI 답변에서 가장 효과가 큰 스키마.
export function localBusinessLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": ["ProfessionalService", "GeneralContractor"],
    "@id": `${site.url}/#business`,
    // 이름은 손님이 찾는 브랜드명으로 둔다. 예전에는 사업자 상호(폴앤마리)가 name 이라
    // 검색엔진·AI 가 이 사이트의 주인을 "브랜드각"으로 묶지 못했다(2026-12-12).
    name: site.brandNameKo,
    legalName: site.business.name, // 사업자 상호(폴앤마리)
    alternateName: [site.brandNameEn, site.business.name],
    logo: abs("/logo-512.png"),
    description: site.description,
    url: site.url,
    image: abs(site.ogImage),
    telephone: site.business.phone,
    address: {
      "@type": "PostalAddress",
      addressLocality: "성남시 분당구",
      addressRegion: "경기도",
      addressCountry: "KR",
    },
    // 본사는 분당이지만 서비스는 전국.
    areaServed: { "@type": "Country", name: "대한민국" },
    // 같은 브랜드의 외부 프로필 (있는 것만) — 검색엔진이 하나로 묶어 신뢰도 반영.
    sameAs: [
      site.social.instagram,
      site.social.threads,
      site.social.youtube,
      site.social.blog,
    ].filter(Boolean),
    // 자격·면허 — 화면(회사·신뢰 페이지)에 이미 쓰인 문구를 기계가 읽는 형식으로 옮긴 것.
    // 새로운 주장을 추가하지 않는다.
    hasCredential: [
      {
        "@type": "EducationalOccupationalCredential",
        credentialCategory: "국가공인 자격",
        name: "국가공인 경영지도사",
      },
    ],
    // 2026-11-17 대표: 인테리어 디자인 브랜드로 읽혀야 한다 → 다루는 분야도 화면 문구(홈·서비스·업종 안내)와 같게.
    knowsAbout: [
      "매장 인테리어 디자인",
      "상업 공간 인테리어 시공",
      "카페 인테리어",
      "식당·레스토랑 인테리어",
      "뷰티 매장 인테리어",
      "리테일 매장 인테리어",
      "백화점·쇼핑몰 입점 매장 시공",
    ],
    slogan: site.tagline,
  };
}

// 웹사이트 — 브랜드·검색 정보.
export function websiteLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${site.url}/#website`,
    url: site.url,
    name: site.brandNameKo,
    alternateName: site.brandNameEn,
    description: site.description,
    inLanguage: "ko-KR",
    publisher: { "@id": `${site.url}/#business` },
  };
}

// 제공 서비스 — 서비스 페이지(2026-11-17 다시 씀)와 같은 내용: 상담 → 디자인 → 시공을 한 팀이 잇는다.
export function serviceLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    provider: { "@id": `${site.url}/#business` },
    name: "매장 인테리어 디자인·시공",
    serviceType: "상업 공간 인테리어 디자인·시공",
    description: site.description,
    areaServed: "KR",
    url: `${site.url}/service`,
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "서비스",
      itemListElement: [
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "인테리어 상담",
            description:
              "업종·평수·공사 시작 시기를 듣고 디자인 방향과 진행 순서를 잡습니다. 국가공인 경영지도사가 상담합니다.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "매장 인테리어 디자인",
            description:
              "카페·식당·뷰티·리테일 매장의 컨셉, 배치, 마감을 도면으로 정합니다.",
          },
        },
        {
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: "매장 인테리어 시공",
            description: site.showLicense
              ? "실내건축공사업 등록 업체 (주)디자인드비가 시공합니다."
              : "(주)디자인드비가 시공합니다.",
          },
        },
      ],
    },
  };
}

// 블로그 글(Article) — 검색·AI가 "이 주제의 콘텐츠"로 인식하게.
export function articleLd(a: {
  slug: string;
  title: string;
  description: string;
  cover: string;
  date: string;
  updated: string;
  category?: string;
  keywords?: string[];
}): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: a.title,
    description: a.description,
    image: abs(a.cover),
    datePublished: a.date,
    dateModified: a.updated,
    inLanguage: "ko-KR",
    url: `${site.url}/insights/${a.slug}`,
    mainEntityOfPage: `${site.url}/insights/${a.slug}`,
    isPartOf: { "@id": `${site.url}/insights#blog` },
    ...(a.category ? { articleSection: a.category } : {}),
    ...(a.keywords && a.keywords.length ? { keywords: a.keywords.join(", ") } : {}),
    author: { "@type": "Organization", name: site.brandNameKo },
    // 감수 표기는 직함까지만 (실명 비공개 — 대표님 결정).
    reviewedBy: { "@type": "Person", name: "국가공인 경영지도사" },
    publisher: { "@id": `${site.url}/#business` },
  };
}

// FAQ — 질문·답변. AI 답변엔진이 그대로 인용하기 좋은 포맷.
export function faqLd(
  items: { q: string; a: string }[]
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };
}

// 빵부스러기 — 검색 결과에 "홈 > 인사이트 > 글제목" 경로가 뜨게 한다.
export function breadcrumbLd(
  trail: { name: string; path: string }[]
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: "홈", path: "/" }, ...trail].map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${site.url}${it.path === "/" ? "" : it.path}`,
    })),
  };
}

// 인사이트 전체 — 낱개 글이 아니라 "이 브랜드가 운영하는 콘텐츠 묶음"으로 인식시킨다.
export function blogLd(
  posts: { slug: string; title: string; description: string; date: string }[]
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${site.url}/insights#blog`,
    name: `${site.brandNameKo} 인사이트`,
    description: "매장 인테리어 디자인·시공과 매장 창업 실무 정보.",
    url: `${site.url}/insights`,
    inLanguage: "ko-KR",
    publisher: { "@id": `${site.url}/#business` },
    blogPost: posts.map((p) => ({
      "@type": "BlogPosting",
      headline: p.title,
      description: p.description,
      datePublished: p.date,
      url: `${site.url}/insights/${p.slug}`,
    })),
  };
}
