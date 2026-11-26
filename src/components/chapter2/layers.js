// chapter 02.psd 레이어 좌표 (원본 캔버스 1920 × 980 기준, px)
// 배열 순서 = 쌓이는 순서 (아래 → 위). PSD 레이어 순서와 동일하게 유지할 것.
//
// 엘파바 hover (chapter 02-엘파바 hover.psd) 레이어는 eh_ 로 시작
//   for: 'elphaba' → 엘파바 hover 때만 나타남 (Chapter2Scene.css)

// 가시: 뿌리(root, 조각 박스 기준 %)에서 reach(px)만큼 자라남
// 뿌리 = 화면 끝에 붙은 덩굴은 붙은 지점, 그 외는 가장 굵은 지점
// delay(초): 왼쪽 덩굴부터 → 엘파바 뒤 덩굴 순으로 자라남
// 한 번 자라면 hover를 풀어도 남음 — 단, hoverOnly는 커진 엘파바 망토 뒤에 붙은 조각이라
//   엘파바가 원래 크기로 돌아오면 허공에 떠 보여서 hover 중에만 보임
//
// 기본 가시 3조각은 hover PSD에서 모양은 같고 1.18배 커진 것 →
//   기본 위치/크기에서 시작해 제자리에서 hover 크기로 펼쳐짐 (morph)
//   from/to = 같은 조각의 기본 / hover PSD 바운딩 박스 [x0, y0, x1, y1]
const EH_THORNS_MORPH = [
  { name: 'eh_thorn_0', x: 0, y: 44, w: 195, h: 219, from: [-21, 125, 151, 296], to: [-8, 49, 195, 251], delay: 0 },
  { name: 'eh_thorn_1', x: 0, y: 202, w: 284, h: 224, from: [-59, 255, 220, 446], to: [-53, 202, 276, 428], delay: 0.1 },
  { name: 'eh_thorn_2', x: 0, y: 467, w: 158, h: 205, from: [-21, 479, 92, 667], to: [-8, 467, 125, 689], delay: 0.25 },
].map((t) => ({ ...t, morph: true, for: 'elphaba' }))

// hover에서 새로 생긴 가시: 뿌리에서부터 자라남
const EH_THORNS = [
  { name: 'eh_thorn_5', x: 141, y: 424, w: 174, h: 132, root: [87, 66.5], reach: 155, delay: 0.35 },
  { name: 'eh_thorn_3', x: 247, y: 588, w: 307, h: 392, root: [73, 100], reach: 393, delay: 0.2 },
  { name: 'eh_thorn_9', x: 608, y: 256, w: 288, h: 276, root: [25.2, 64.5], reach: 217, delay: 0.3 },
  { name: 'eh_thorn_8', x: 751, y: 582, w: 88, h: 109, root: [64.3, 58.8], reach: 84, delay: 0.45, hoverOnly: true },
  { name: 'eh_thorn_6', x: 767, y: 796, w: 104, h: 136, root: [30.4, 76], reach: 103, delay: 0.5, hoverOnly: true },
  { name: 'eh_thorn_7', x: 784, y: 912, w: 78, h: 68, root: [29.5, 100], reach: 71, delay: 0.55, hoverOnly: true },
  { name: 'eh_thorn_4', x: 601, y: 954, w: 99, h: 26, root: [49, 96.2], reach: 52, delay: 0.6, hoverOnly: true },
].map((t) => ({ ...t, grow: true, for: 'elphaba' }))

export const layers = [
  { name: 'bg', x: 0, y: 0, w: 1920, h: 980 },
  { name: 'ground', x: 348, y: 636, w: 1109, h: 344 },
  { name: 'road', x: 853, y: 664, w: 228, h: 291 },
  { name: 'pink_cloud', x: 433, y: 33, w: 1487, h: 947 },
  { name: 'green_cloud', x: 0, y: 10, w: 1018, h: 970 },
  // 엘파바 hover: 초록 구름 그룹 안에 추가된 가시
  { name: 'eh_thorn_cloud', x: 0, y: 646, w: 267, h: 302, root: [90.1, 92.6], reach: 349, delay: 0.15, grow: true, for: 'elphaba' },
  { name: 'grass', x: 627, y: 420, w: 670, h: 272 },
  // 기본 가시 (07_가시덤불) — 3조각은 morph, 짝이 없는 왼쪽 아래 조각은 hover 때 사라짐
  // 가시 그림자(07_그림자)는 가장 가까운 조각 이미지에 나눠 합쳐 둠 → 가시와 함께 커지고 자라남
  { name: 'thorn_base_3', x: 0, y: 671, w: 132, h: 143, hideFor: 'elphaba' },
  ...EH_THORNS_MORPH,
  ...EH_THORNS,
  { name: 'moon', x: 339, y: 39, w: 111, h: 151 },
  { name: 'glinda_shadow', x: 1407, y: 286, w: 513, h: 694, dimFor: 'elphaba' },
  { name: 'glinda_deco', x: 1421, y: 45, w: 499, h: 935, dimFor: 'elphaba' },

  // 스마트 오브젝트 원본(고해상도)을 변형 박스에 맞춤
  // 인물: PSD '엘파바 채도' / '글린다 채도'(채도 -70)를 이미지에 적용해 둠
  //       컬러 원본은 elphaba_color / glinda_color (hover 장면용)
  { name: 'logo', x: 684, y: 30, w: 551, h: 432, alt: 'Elphaba & Glinda' },
  { name: 'glinda', x: 1115, y: 183, w: 753, h: 925, alt: '글린다', dimFor: 'elphaba' },
  // 엘파바 hover: 엘파바 뒤 빛 (SCREEN)
  { name: 'eh_glow', x: 362, y: 105, w: 369, h: 378, blend: 'screen', fade: true, for: 'elphaba' },
  { name: 'elphaba', x: 183, y: 117, w: 588, h: 882, alt: '엘파바' },
  // 엘파바 hover: 안개 + 반짝이 (PSD 레이어 19, 20)
  { name: 'eh_fog', x: 0, y: 0, w: 980, h: 980, fade: true, for: 'elphaba' },
  { name: 'eh_fog2', x: 10, y: 79, w: 825, h: 846, fade: true, for: 'elphaba' },

  { name: 'bubble_shadow', x: 1114, y: 100, w: 806, h: 880, dimFor: 'elphaba' },
  { name: 'bubble', x: 1851, y: 360, w: 69, h: 188, dimFor: 'elphaba' },
  { name: 'light_shadow', x: 1744, y: 39, w: 176, h: 689, dimFor: 'elphaba' },
  // PSD '빛' 그룹은 핀 라이트 — 픽셀을 2c-1로 변환해 lighten으로 동일하게 재현
  { name: 'light', x: 1764, y: 71, w: 156, h: 637, blend: 'lighten', dimFor: 'elphaba' },
  { name: 'ribbon', x: 1802, y: 715, w: 118, h: 205, dimFor: 'elphaba' },

  { name: 'grain', x: 0, y: 0, w: 1920, h: 980, blend: 'overlay', opacity: 0.2 },
]

// 인물 hover 설정 (스테이지 px)
export const CHARACTERS = {
  elphaba: {
    // 기본 → hover 박스: 가운데 기준 1.192배 (chapter 02-엘파바 hover.psd)
    base: { x: 183, y: 117, w: 588, h: 882 },
    hover: { x: 126.1, y: 32.1, w: 700.8, h: 1051.7 },
    // 커서 버튼: 300×300 PSD를 180×180으로 배치
    cursor: { name: 'eh_cursor', size: 180 },
  },
}

// 로고 → 엘파바 초록 로고 전환
// 초록 로고를 기존 로고 글자 영역에 정확히 겹쳐 놓고(aligned, 기존 로고 박스 대비 %),
// 색이 바뀌는 동안 PSD hover 위치로 살짝 이동 (글자 영역 base → hover)
export const LOGO_ELPHABA = {
  aligned: { left: -0.816, top: -1.379, width: 101.761, height: 98.717 },
  origin: [2.417, 5.893],
  translate: [-0.976, -0.193],
  scale: [1.01722, 1.00308],
}
