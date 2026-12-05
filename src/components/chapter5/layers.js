// chapter 05.psd 레이어 좌표 (원본 캔버스 1920 × 980 기준, px)
// 배열 순서 = 쌓이는 순서 (아래 → 위). PSD 레이어 순서와 동일하게 유지할 것.
//
// Chapter 1(낮)의 밤 버전 — 등장 연출도 Chapter 1과 같음 (길 → 구름 → 열기구 → 성 → 제목)
//   별 4개는 Chapter 4 앨범 4장이 날아와서 됨 (STARS, Chapter4to5.jsx)
//   이어서 하단 출연·제작 정보가 한 줄씩 나타남
//
// ※ PSD의 곡선·색조/채도·밝기 조정 레이어와 맨 위 그레이디언트·빛 레이어는 각 이미지에 미리 합쳐 둠
//   (최종 화면이 PSD 합성본과 같도록, 요소별로 뽑아서 보이는 부분은 합성본 색 그대로 사용)
//   — PSD를 바꾸면 이미지를 다시 뽑아야 함
//
// anim: 등장 애니메이션 종류 (Chapter5Scene.css)
//   road | cloud-left | cloud-right | balloon | castle | title
//   하늘(bg)·땅(ground)은 Chapter 4 → 5 전환 중에 스크롤에 맞춰 나타남 (Chapter4to5.jsx)
// delay: 등장 시작 시간 (초)

// 타임라인 — 여기 숫자만 바꾸면 전체 연출 타이밍이 조정됩니다. (Chapter 1과 같은 간격)
export const T = {
  road: 0.3,
  clouds: 1.2,
  balloon: 2.6,
  castleLeft: 3.6,
  castleRight: 4.1,
  castleCenter: 4.6,
  castleMid: 5.1,
  title: 6.2,
  credits: 7.6, // 출연·제작 정보 첫 줄
  creditGap: 0.45, // 줄 사이 간격
}

export const layers = [
  // 하늘 + 뒤쪽 안개 구름
  { name: 'bg', x: 0, y: 0, w: 1920, h: 980 },

  // 구름 (08_cloud_back) — 왼쪽 구름은 왼→오, 오른쪽 구름은 오→왼
  //   구름1은 땅에 완전히 가려져 있어서 뺌
  { name: 'cloud_2', x: 1503, y: 282, w: 417, h: 640, anim: 'cloud-right', delay: T.clouds },
  { name: 'cloud_3', x: 1383, y: 422, w: 537, h: 558, anim: 'cloud-right', delay: T.clouds + 0.25 },
  { name: 'cloud_4', x: 1621, y: 677, w: 299, h: 303, anim: 'cloud-right', delay: T.clouds + 0.4 },
  { name: 'cloud_6', x: 0, y: 263, w: 411, h: 394, anim: 'cloud-left', delay: T.clouds },
  { name: 'cloud_7', x: 0, y: 432, w: 531, h: 495, anim: 'cloud-left', delay: T.clouds + 0.25 },

  // 성 (왼쪽 → 오른쪽 → 센터 → 가운데)
  { name: 'castle_back', x: 533, y: 495, w: 855, h: 227, anim: 'castle', delay: T.castleLeft },
  // castle_back에서 잘라낸 가운데 뒤 진초록 탑 — 맨 마지막 성(castle_mid)과 함께 등장 (Chapter 1과 동일)
  { name: 'castle_back_center', x: 856, y: 471, w: 58, h: 145, anim: 'castle', delay: T.castleMid },
  { name: 'castle_mid', x: 889, y: 287, w: 170, h: 355, anim: 'castle', delay: T.castleMid },
  { name: 'castle_left', x: 616, y: 386, w: 253, h: 325, anim: 'castle', delay: T.castleLeft },
  { name: 'castle_right', x: 1055, y: 370, w: 244, h: 337, anim: 'castle', delay: T.castleRight },
  { name: 'castle_center', x: 862, y: 451, w: 199, h: 248, anim: 'castle', delay: T.castleCenter },
  // 성 앞쪽 작은 탑 3개 (오른쪽 탑1, 왼쪽 탑1·2)
  { name: 'castle_front', x: 750, y: 588, w: 347, h: 126, anim: 'castle', delay: T.castleCenter },

  // 지면 — 길이 펼쳐지기 전에 비지 않도록 길 아래 구멍은 주변 땅색으로 메움
  //   PSD는 가운데 언덕이 길 끝(성문 앞 y≈693)보다 낮아 길이 떠 보여서, 언덕을 그 높이까지 올려 그림
  { name: 'ground', x: 0, y: 683, w: 1920, h: 297 },
  { name: 'road', x: 671, y: 692, w: 520, h: 288, anim: 'road', delay: T.road },

  // 열기구
  { name: 'balloon_1', x: 1367, y: 216, w: 64, h: 103, anim: 'balloon', delay: T.balloon, float: true },
  { name: 'balloon_2', x: 477, y: 384, w: 43, h: 69, anim: 'balloon', delay: T.balloon + 0.35, float: true },

  // 제목 (05 타이틀)
  { name: 'title', x: 636, y: 46, w: 628, h: 235, anim: 'title', delay: T.title, alt: 'The Road Leads Back to Oz' },
]

// 별 (PSD '별' 그룹, 불투명도 60%는 이미지에 포함) — Chapter 4 앨범이 날아와 이 자리에 박힘
//   from: 출발하는 앨범 자리 (-1 왼쪽 / 0 가운데 / 1 오른쪽 / 2 화면 밖 대기 앨범)
export const STARS = [
  { name: 'star_3', x: 401, y: 251, w: 42, h: 41, from: -1 },
  { name: 'star_1', x: 557, y: 387, w: 24, h: 25, from: 0 },
  { name: 'star_2', x: 1317, y: 337, w: 24, h: 25, from: 1 },
  { name: 'star_4', x: 1513, y: 125, w: 42, h: 41, from: 2 },
]

// 하단 출연·제작 정보 (PSD 텍스트 레이어, Cormorant Garamond)
//   x = 가운데 정렬 기준, baseline = 기준선 y, tracking = 자간(1/1000 em), color = PSD 색 × 레이어 불투명도
export const CREDITS = [
  { text: 'STARRING', x: 959.53, baseline: 800.59, size: 15, tracking: 120, weight: 500, color: 'rgba(201, 194, 139, 0.902)' },
  {
    text: 'CYNTHIA ERIVO · ARIANA GRANDE · JONATHAN BAILEY · ETHAN SLATER · MICHELLE YEOH · JEFF GOLDBLUM',
    x: 959.55,
    baseline: 835.67,
    size: 18,
    tracking: 70,
    weight: 400,
    color: 'rgb(215, 208, 162)',
  },
  {
    text: 'DIRECTED BY JON M. CHU · PRODUCED BY MARC PLATT, DAVID STONE',
    x: 959.84,
    baseline: 875.41,
    size: 15,
    tracking: 90,
    weight: 400,
    color: 'rgba(183, 178, 135, 0.851)',
  },
  { text: 'UNIVERSAL PICTURES · WICKED (2024)', x: 960.46, baseline: 903.65, size: 14, tracking: 140, weight: 400, color: 'rgb(159, 155, 118)' },
]

// 마지막 줄까지 다 나타나는 시간(초) — 이후 아래로 더 스크롤하면 Chapter 1로 돌아감
export const OUTRO_DURATION = T.credits + T.creditGap * (CREDITS.length - 1) + 1
