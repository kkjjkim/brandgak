// 시공 사례 — (주)디자인드비가 직접 시공한 매장만 (2026-11-10 대표 결정).
// 포트폴리오 PDF 19쪽 이후(대표·팀장의 이전 회사 경력)와 설계만 한 CHICOR·JAJU는 넣지 않는다.
// 평수는 PDF의 ㎡ ÷ 3.3058 반올림. 사진은 PDF 페이지에서 큰 사진 영역만 잘라낸 것(로고·글자 제외).
export type PortfolioCase = {
  slug: string;
  brand: string;
  kind: string; // 리빙 편집숍·팝업·매장·인숍
  place: string;
  year: number;
  pyeong: number;
  // 캡션 한 줄 — 그 매장에서 실제로 한 일을 구체적으로(2026-11-10 B안 지시서 문구 그대로)
  line: string;
  // public/portfolio/{photo}-1600.webp · -960.webp
  photo: string;
  // 사례 페이지(/portfolio/[slug])용. detail 은 사진에서 눈으로 확인되는 것만 적는다 — 비용·기간·의도는 확인 전이라 쓰지 않는다(2026-12-26).
  detail: string[];
  morePhotos?: string[];
  // 같이 읽을 글
  reads: string[];
};

// 순서는 B안 지시서 표 그대로. 홈은 앞 6개, /portfolio 는 8개 전부.
export const PORTFOLIO: PortfolioCase[] = [
  { slug: "yellowbasket-garosu", brand: "Yellow Basket", kind: "리빙 편집숍", place: "가로수길", pyeong: 30, year: 2022, photo: "yellowbasket-garosu-2", line: "곡선 원목 테이블이 매장 한가운데를 따라 흐르고, 아치 문 너머로 안쪽 공간이 이어집니다.", detail: ["가운데에는 반원과 물결 모양으로 잘린 원목 테이블을 이어 놓았습니다. 직선 진열대와 달리 손님이 테이블을 따라 돌면서 물건을 보게 되는 모양입니다.", "벽 쪽은 검은 기둥에 나무 선반을 건 벽 진열로 정리하고, 거울은 아치와 물결 모양으로 만들어 테이블의 곡선과 맞췄습니다. 상표 색인 노랑은 바구니와 거울 위 로고에만 써서 나무색 사이에서 먼저 눈에 들어옵니다."], reads: ["retail-shop-interior", "store-flow-design", "store-lighting"], morePhotos: ["yellowbasket-garosu"] },
  { slug: "siena-shinsegae-2024", brand: "THE SIENA", kind: "팝업", place: "신세계 강남", pyeong: 28, year: 2024, photo: "siena-shinsegae-2024", line: "회색 체크 바닥 위에 오렌지 벽과 행거를 세워, 멀리서도 브랜드 색이 먼저 보이게 했습니다.", detail: ["안쪽 벽 전체를 오렌지 무늬 벽으로 두고, 바닥은 회색과 흰색이 번갈아 놓인 체크로 깔았습니다. 통로에서 보면 벽 색이 한 덩어리로 보여 옆 매장과 바로 구분됩니다.", "가운데 낮은 단 위에 마네킹 둘을 세우고 옷은 벽 쪽 검은 행거에 걸었습니다. 앞은 비워 두어 통로를 걷던 사람이 막힘없이 안으로 들어올 수 있습니다."], reads: ["popup-store-interior", "department-store-shop-interior", "retail-shop-interior"] },
  { slug: "bbw-centum", brand: "Bath & Body Works", kind: "매장", place: "신세계 센텀시티", pyeong: 31, year: 2025, photo: "bbw-centum", line: "파란 체크 타일 벽과 원목 진열대로 브랜드 색을 그대로 옮겼습니다.", detail: ["입구를 원목 틀로 두르고 안쪽 기둥과 벽에 파란 체크 타일을 붙였습니다. 어두운 돌벽이 있는 복도에서 밝은 나무 틀이 매장의 시작을 알려 줍니다.", "안에는 허리 높이의 원목 진열대를 여러 개로 나눠 놓고 상품을 계단처럼 쌓았습니다. 벽 선반은 천장 가까이까지 채우고 조명을 넣어, 밖에서도 상품 색이 그대로 보입니다."], reads: ["department-store-shop-interior", "store-lighting", "store-facade-design"] },
  { slug: "siena-lotte-jamsil", brand: "THE SIENA", kind: "매장", place: "롯데 잠실", pyeong: 15, year: 2023, photo: "siena-lotte-jamsil", line: "15평 안에 기둥을 감싼 디스플레이와 행거를 나눠 세웠습니다.", detail: ["매장 안에 있는 큰 기둥을 짙은 금속색 판으로 감싸고 로고와 세로 화면을 달았습니다. 치울 수 없는 기둥이 매장의 간판이 된 셈입니다.", "기둥 둘레로 아치 모양 초록 행거와 낮은 옷 진열대를 나눠 세웠습니다. 벽이 없는 자리라 사방에서 들어올 수 있고, 바닥 카펫의 색이 매장의 경계를 대신합니다."], reads: ["department-store-shop-interior", "small-space-interior", "store-flow-design"] },
  { slug: "bbw-ak-hongdae", brand: "Bath & Body Works", kind: "인숍", place: "AK 홍대", pyeong: 8, year: 2024, photo: "bbw-ak-hongdae", line: "8평 인숍에 브랜드 벽과 진열대를 모두 담았습니다.", detail: ["벽 두 면이 만나는 모서리 자리입니다. 두 벽을 모두 파란 체크와 조명 넣은 선반으로 채워, 작은 면적에서도 매장이 넓게 이어져 보입니다.", "앞에는 남색 진열대 하나와 흰 진열대 하나만 놓았습니다. 진열대 수를 줄인 만큼 손님이 설 자리가 남습니다."], reads: ["small-space-interior", "department-store-shop-interior", "store-lighting"] },
  { slug: "mofun-ipark", brand: "Mofun", kind: "매장", place: "용산 아이파크몰", pyeong: 32, year: 2025, photo: "mofun-ipark", line: "원형 무대와 색을 입힌 진열대로 통로의 시선을 모았습니다.", detail: ["앞쪽에 청록 체크무늬 원형 무대를 두고 그 위에 캐릭터 조형물을 세웠습니다. 바로 뒤에는 모서리를 둥글린 은색 카운터가 있고, 천장에는 글자가 흐르는 띠 화면을 매달았습니다.", "상품 진열대는 아래 받침만 노랑과 청록으로 칠해 줄마다 구분했습니다. 위쪽은 흰색으로 두어 상품 포장 색이 묻히지 않습니다."], reads: ["retail-shop-interior", "store-flow-design", "department-store-shop-interior"] },
  { slug: "bbw-parnas", brand: "Bath & Body Works", kind: "매장", place: "파르나스몰", pyeong: 29, year: 2025, photo: "bbw-parnas", line: "입구 정면에서 매장 안쪽 진열까지 한눈에 들어오게 열었습니다.", detail: ["입구를 원목으로 두르고 위에는 파란 타일과 빛나는 로고를 올렸습니다. 문을 닫아 거는 벽 없이 앞을 다 열어, 통로에서 안쪽 벽까지 한눈에 보입니다.", "가운데 진열대를 앞뒤 한 줄로 놓고 양옆 벽은 전부 조명 선반으로 채웠습니다. 손님은 가운데 진열대를 두고 왼쪽이나 오른쪽으로 한 바퀴 돌아 나오게 됩니다."], reads: ["store-facade-design", "department-store-shop-interior", "store-flow-design"] },
  { slug: "siena-shinsegae-2023", brand: "THE SIENA", kind: "팝업", place: "신세계 강남", pyeong: 28, year: 2023, photo: "siena-shinsegae-2023", line: "분홍 타일 벽과 흰 커튼으로 입구를 무대처럼 세웠습니다.", detail: ["입구 가운데에 흰 커튼을 늘어뜨린 틀을 세우고 마네킹 둘을 그 안에 세웠습니다. 양옆 벽은 분홍 무늬 타일이라, 가운데 흰 자리가 무대처럼 도드라집니다.", "바닥은 회색 체크로 깔고 옷 행거는 양쪽 벽으로 붙였습니다. 가운데를 비워 두어 커튼 뒤 안쪽까지 시선이 이어집니다."], reads: ["popup-store-interior", "flagship-store-interior", "department-store-shop-interior"] },
];

export const getCase = (slug: string) => PORTFOLIO.find((p) => p.slug === slug) ?? null;

export const caseTitle = (p: PortfolioCase) => `${p.brand} ${p.place} ${p.kind}`;

export function portfolioMeta(p: PortfolioCase) {
  return `${p.kind} · ${p.place} · ${p.pyeong}평 · ${p.year}`;
}

// 시공 회사 실명 — 사례 캡션·증거 줄에 같은 표기를 쓴다.
export const BUILDER = "(주)디자인드비";
export const BUILDER_ADDRESS = "서울 서초구 강남대로23길 26";

export function portfolioImage(image: string) {
  return {
    src: `/portfolio/${image}-1600.webp`,
    srcSet: `/portfolio/${image}-960.webp 960w, /portfolio/${image}-1600.webp 1600w`,
  };
}
