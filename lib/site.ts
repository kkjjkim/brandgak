// 사이트 공통 설정. 브랜드명·숫자 등 PRD 의 [ ] 자리는 지어내지 않고 플레이스홀더로 둔다.
// (AGENTS.md 7번 / PRD 규칙)

export const site = {
  // 화면 로고 = 브랜드각 (2026-10-09 대표 결정: PAUL & MARIE → 브랜드각 하나로 통일).
  // 로고·탭 제목·검색 이름이 달라 처음 온 사람이 헷갈리던 문제. 사업자명(폴앤마리)은 푸터에만.
  brandName: "브랜드각",
  // 검색용 이름. 지금은 로고와 같지만 탭 제목·구조화 데이터가 이 값을 쓰므로 남겨 둔다.
  brandNameKo: "브랜드각",
  // 영문 표기 — 구조화 데이터 alternateName 용.
  brandNameEn: "BRANDGAK",
  // 2026-11-17 대표: 브랜드각은 "인테리어 디자인 브랜드"로 읽혀야 한다(컨셉·창업 상담 창구가 아니라).
  tagline: "카페·식당·뷰티·리테일 매장 인테리어 디자인과 시공",
  description:
    "카페·식당·뷰티·리테일 매장의 인테리어 디자인과 시공. 백화점 브랜드 매장을 시공해 온 (주)디자인드비가 짓고, 경영지도사가 상담부터 함께합니다.",
  // 대표(정규) 도메인 — SEO는 주소를 하나로 통일해야 한다.
  // 커스텀 도메인을 사면 이 한 줄만 바꾸면 사이트맵·OG·구조화 데이터가 전부 따라 바뀐다.
  url: "https://www.brandgak.com",
  // 공유·검색 미리보기 썸네일 (카톡/문자/구글). public 경로.
  // 2026-12-26: 만든 그림(hero.jpg)이 회사 대표 사진처럼 나가고 있어 직접 시공한 매장 사진(Yellow Basket 가로수길)으로 바꿨다.
  ogImage: "/og-store.jpg",
  // 검색 키워드 (전국·업종·서비스 조합)
  keywords: [
    "브랜드각",
    "상업공간 인테리어",
    "매장 인테리어",
    "인테리어 디자인",
    "공간 디자인",
    "인테리어 컨설팅",
    "레스토랑 인테리어",
    "카페 인테리어",
    "상업 공간 인테리어",
    "공간 브랜딩",
    "프리미엄 인테리어 시공",
    "경영지도사",
  ],
  // 검색엔진 사이트 소유확인 코드 (있으면 넣기, 없으면 빈 값)
  verification: {
    // Google Search Console 인증 코드 (여러 속성 지원 — brandgak.com + 기존 vercel.app)
    google: [
      "MkC2zgMQQbj-Wo07wg5iAa6Hvcc5pfhYu_rK49YHOgk", // www.brandgak.com
      "CiLGc9VaMh8Sn8RLoXDCaw6uMsz4R8gN816SI3XwQ_U", // 기존 vercel.app
    ],
    // 네이버 서치어드바이저 사이트 확인 코드 (여러 사이트 지원)
    naver: [
      "8141454da817137204d585651bb68d6e94d373a1", // www.brandgak.com
      "3d429b597536edad2479d872dfc7e3109fdf5a91", // 기존 vercel.app
    ],
  },
  // 히어로 배경 영상 (Seedance, 비-Kling). 빈 값이면 hero.jpg + 슬로우 줌(흔들림 0)으로 폴백.
  heroVideoUrl:
    "https://d8j0ntlcm91z4.cloudfront.net/user_3ENGcOxBKgSEY8wEkyt8qggU2YN/hf_20260703_040517_7a424d9b-85f2-47b6-af66-c04440f0e843.mp4",
  // 운영자가 채울 실적 숫자 — 지어내지 않는다.
  stats: {
    completed: "[ ]", // 완공 곳
    years: "[ ]", // 업계 경력 년
    highlight: "[성과 한 줄]",
  },
  // 소셜/외부 프로필 (브랜드각 본인 계정이 생기면 여기에 넣으면 푸터+sameAs 자동 연결).
  // 지금은 브랜드각 소유 계정이 없어 비워둔다. (타 브랜드 계정을 넣으면 SEO 정체성이 흐려짐)
  social: {
    instagram: "",
    threads: "",
    youtube: "",
    blog: "",
  },
  // 분석/광고 추적 ID (값이 있을 때만 해당 스크립트가 로드됨).
  // 공개용 클라이언트 ID라 코드/깃에 있어도 안전 (비밀키 아님).
  analytics: {
    ga4: "G-DL2TCKGL02", // Google Analytics 4 측정 ID (G-XXXXXXXXXX)
    googleAdsId: "", // Google Ads 전환 ID (AW-XXXXXXXXXX)
    googleAdsLabel: "", // Google Ads 전환 라벨
    metaPixelId: "", // Meta(페북·인스타) 픽셀 ID
    // Turnstile 사이트 키는 공개용이라 코드에 둬도 안전(브라우저에 어차피 노출됨).
    // 비밀 키(TURNSTILE_SECRET_KEY)는 절대 코드에 두지 말고 Vercel 환경변수로만.
    turnstileSiteKey: "0x4AAAAAAD5YbmWz8SD3yjtc",
  },
  // 글 끝 "체크리스트 받기"로 모은 이메일이 들어가는 Resend 명단(세그먼트) ID. 공개돼도 안전한 식별자(비밀키 아님).
  // 새 글 안내는 이 명단에 Resend 브로드캐스트로 보낸다. 환경변수 RESEND_AUDIENCE_ID 가 있으면 그쪽이 우선.
  resendAudienceId: "3b72b5d9-eac9-4abc-bf08-7bfcdb7936a3",
  // 상담 알림 메일 제목 앞에 붙는 프로젝트 식별 태그.
  // 여러 프로젝트를 운영할 때 메일함에서 어느 사이트에서 온 신청인지 구분하기 위함.
  mailTag: "브랜드각",
  // 카카오톡 채널 주소(예: https://pf.kakao.com/_xxxx). 빈 값이면 카톡 버튼 자리에 전화(헤더·첫 화면)·문자(하단 바)를 대신 보여준다.
  kakaoUrl: "",
  // "실내건축공사업 등록" 표기. KISCON에서 (주)디자인드비 등록을 확인한 뒤에만 true로 켠다(2026-11-10 지시서).
  showLicense: true,
  // 사업자 정보 (푸터)
  business: {
    name: "폴앤마리",
    registration: "720-11-01939",
    address: "경기도 성남시 분당구",
    phone: "010-8533-0140",
  },
} as const;

// 머리말 메뉴 — 2026-11-10 B안: 시공 사례 · 상담 두 개만. 인사이트는 꼬리말에서 연결.
export const navItems = [
  { href: "/portfolio", label: "시공 사례" },
  { href: "/plan", label: "3D 배치" }, // 2026-12-26 추가 — 평수별 배치 미리보기
  { href: "/#apply", label: "상담" },
] as const;

// 바닥글 메뉴 — B안 지시서(2026-11-10)의 네 개. 컨셉 진단은 인사이트 글에서만 연결한다.
// 서비스(/service)는 이제 사이트맵에만 있다 — 다시 넣을지는 대표 확인 필요(docs/redesign-1110-b-result.md).
export const footerNavItems = [
  { href: "/portfolio", label: "시공 사례" },
  { href: "/plan", label: "평수별 3D 배치" },
  { href: "/insights", label: "인사이트" },
  { href: "/service", label: "서비스" },
  { href: "/company", label: "회사 소개" },
  { href: "/#apply", label: "상담" },
  { href: "/privacy", label: "개인정보처리방침" },
] as const;

// 2026-11-17: "무료 상담"만으로는 무슨 상담인지 몰라 장사·매출 고민까지 들어왔다. 버튼에 업종(인테리어)을 적는다.
// 무료라는 점은 버튼 아래 작은 글씨로 알린다.
export const CTA_LABEL = "인테리어 상담 신청";
