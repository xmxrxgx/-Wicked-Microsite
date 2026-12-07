// chapter 01.psd 레이어 좌표 (원본 캔버스 1920 × 980 기준, px)
// 배열 순서 = 쌓이는 순서 (아래 → 위). PSD 레이어 순서와 동일하게 유지할 것.
//
// anim: 등장 애니메이션 종류 (Chapter1Scene.css 참고)
//   fade | road | cloud-left | cloud-right | cloud-center | balloon | castle | logo
// delay: 등장 시작 시간 (초)

export const STAGE_W = 1920
export const STAGE_H = 980

// 타임라인 — 여기 숫자만 바꾸면 전체 연출 타이밍이 조정됩니다.
export const T = {
  road: 0.3,
  clouds: 1.2,
  balloon: 2.6,
  castleLeft: 3.6,
  castleRight: 4.1,
  castleCenter: 4.6,
  castleMid: 5.1,
  lights: 5.7,
  logo: 6.2,
}

// 인트로 전체 길이(초): 로고 등장 시작 + 로고 애니메이션 길이(Chapter1Scene.css의 c1-logo 1.6s)
const LOGO_DURATION = 1.6
export const INTRO_DURATION = T.logo + LOGO_DURATION

// Chapter 5에서 되돌아왔을 때: 성까지 완성된 장면에서 로고만 떠오름
//   로고 등장 시작(초) — 화면 가림막이 걷히는 시간(App.jsx VEIL_MS 0.9초)에 맞춰 거의 밝아졌을 때
export const REPLAY_LOGO_DELAY = 0.7
export const REPLAY_DURATION = REPLAY_LOGO_DELAY + LOGO_DURATION

export const layers = [
  { name: 'bg', x: 0, y: 0, w: 1920, h: 980 },

  // 구름 (08_cloud_back) — 왼쪽 구름은 왼→오, 오른쪽 구름은 오→왼
  // cloud_5(가운데): 원본에서 비어 있던 아래쪽을 질감 그대로 y=771까지 확장함
  //   + 좌우로 같은 구름을 줄여 계단식으로 2단씩 겹쳐 연장(원본 x=512~1452 → 12~1912)
  //   — 등장할 때 사선으로 잘린 가장자리가 보이지 않도록. flat.webp에도 반영됨
  //   PSD에선 오른쪽 구름보다 위였지만, 좌우 구름이 모두 가운데 구름 위로 오도록 맨 아래에 둠
  { name: 'cloud_5', x: 12, y: 111, w: 1900, h: 660, anim: 'cloud-center', delay: T.clouds + 0.2 },
  { name: 'cloud_2', x: 1353, y: 35, w: 567, h: 650, anim: 'cloud-right', delay: T.clouds },
  { name: 'cloud_3', x: 1233, y: 182, w: 569, h: 612, anim: 'cloud-right', delay: T.clouds + 0.25 },
  { name: 'cloud_4', x: 1471, y: 382, w: 449, h: 401, anim: 'cloud-right', delay: T.clouds + 0.4 },
  { name: 'cloud_6', x: 0, y: 27, w: 551, h: 430, anim: 'cloud-left', delay: T.clouds },
  { name: 'cloud_7', x: 0, y: 176, w: 671, h: 551, anim: 'cloud-left', delay: T.clouds + 0.25 },
  { name: 'cloud_8', x: 0, y: 514, w: 424, h: 270, anim: 'cloud-left', delay: T.clouds + 0.4 },
  { name: 'cloud_1', x: 1592, y: 591, w: 328, h: 265, anim: 'cloud-right', delay: T.clouds + 0.55 },

  // 성 뒤 빛줄기
  { name: 'castle_light', x: 217, y: 0, w: 1466, h: 980, blend: 'lighten', anim: 'fade', delay: T.lights },
  { name: 'line_light_bright', x: 436, y: 192, w: 1015, h: 512, blend: 'screen', opacity: 0.5, anim: 'fade', delay: T.lights },
  { name: 'line_light', x: 434, y: 220, w: 1045, h: 497, blend: 'screen', opacity: 0.8, anim: 'fade', delay: T.lights },

  // 로고 (PSD에서 성 뒤에 배치됨) — 스마트 오브젝트 원본 2048×768을 변형 박스에 맞춤
  { name: 'logo', x: 555.45, y: 23.96, w: 784.11, h: 294.04, anim: 'logo', delay: T.logo },

  // 성
  { name: 'castle_back', x: 285, y: 425, w: 1335, h: 384, anim: 'fade', delay: T.castleLeft },
  // castle_back에서 잘라낸 가운데 뒤 진초록 성 — 맨 마지막 성(castle_mid)과 함께 등장
  { name: 'castle_back_center', x: 790, y: 425, w: 89, h: 223, anim: 'castle', delay: T.castleMid },
  { name: 'castle_mid', x: 855, y: 143, w: 262, h: 543, anim: 'castle', delay: T.castleMid },
  { name: 'tower_glow', x: 588, y: 50, w: 732, h: 634, blend: 'screen', anim: 'fade', delay: T.lights },
  { name: 'castle_left', x: 437, y: 295, w: 387, h: 499, anim: 'castle', delay: T.castleLeft },
  { name: 'castle_right', x: 1109, y: 272, w: 375, h: 515, anim: 'castle', delay: T.castleRight },
  { name: 'castle_center', x: 813, y: 394, w: 306, h: 383, anim: 'castle', delay: T.castleCenter },
  { name: 'gate_glow', x: 750, y: 450, w: 415, h: 417, blend: 'screen', opacity: 0.6, anim: 'fade', delay: T.lights },
  { name: 'road_glow', x: 932, y: 722, w: 53, h: 37, blend: 'screen', opacity: 0.9, anim: 'fade', delay: T.lights },

  // 지면
  // 02_glass: 덤불 사이에 성 앞쪽 탑이 끼어 있어 3장으로 분리
  { name: 'grass_back', x: 115, y: 688, w: 1583, h: 105 },
  { name: 'castle_front', x: 712, y: 614, w: 425, h: 155, anim: 'castle', delay: T.castleCenter },
  { name: 'grass_front', x: 0, y: 677, w: 1920, h: 129 },
  { name: 'ground', x: 0, y: 743, w: 1920, h: 237 },
  // 길 + 길 그림자(10_ground_shadow)를 한 장으로 — 함께 아래에서 위로 펼쳐짐
  { name: 'road', x: 569, y: 743, w: 646, h: 237, anim: 'road', delay: T.road },

  // 열기구 (PSD 최상단)
  { name: 'balloon', x: 1327, y: 159, w: 106, h: 170, anim: 'balloon', delay: T.balloon, float: true },

  { name: 'grain', x: 0, y: 0, w: 1920, h: 980, blend: 'overlay', opacity: 0.2 },
]
