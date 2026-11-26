// chapter 02.psd 레이어 좌표 (원본 캔버스 1920 × 980 기준, px)
// 배열 순서 = 쌓이는 순서 (아래 → 위). PSD 레이어 순서와 동일하게 유지할 것.
//
// 엘파바 hover (chapter 02-엘파바 hover.psd) 레이어는 eh_ 로 시작
// 글린다 hover (chapter 02-글린다 hover.psd) 레이어는 gh_ 로 시작
//   for: 'elphaba' | 'glinda' → 그 인물 hover 때만 나타남 (Chapter2Scene.css)
//   hideFor / dimFor → 그 인물 hover 때 사라짐 / PSD '색조/채도 1'(채도 -20, 밝기 -10)로 가라앉음

// 가시: 뿌리(root, 조각 박스 기준 %)에서 reach(px)만큼 자라남
// 뿌리 = 화면 끝에 붙은 덩굴은 붙은 지점, 그 외는 가장 굵은 지점
// delay(초): 왼쪽 덩굴부터 → 엘파바 뒤 덩굴 순으로 자라남
// hover를 풀면 다시 뿌리 쪽으로 줄어들어 기존 상태로 돌아감
//
// 기본 가시 3조각은 hover PSD에서 모양은 같고 1.18배 커진 것 →
//   기본 위치/크기에서 시작해 제자리에서 hover 크기로 펼쳐짐 (morph)
//   from/to = 같은 조각의 기본 / hover PSD 바운딩 박스 [x0, y0, x1, y1]
const EH_THORNS_MORPH = [
  { name: 'eh_thorn_0', x: 0, y: 44, w: 195, h: 219, from: [-21, 125, 151, 296], to: [-8, 49, 195, 251], delay: 0 },
  { name: 'eh_thorn_1', x: 0, y: 202, w: 284, h: 224, from: [-59, 255, 220, 446], to: [-53, 202, 276, 428], delay: 0.1 },
  { name: 'eh_thorn_2', x: 0, y: 467, w: 158, h: 205, from: [-21, 479, 92, 667], to: [-8, 467, 125, 689], delay: 0.25 },
].map((t) => ({ ...t, morph: true, for: 'elphaba', dimFor: 'glinda' }))

// hover에서 새로 생긴 가시: 뿌리에서부터 자라남
const EH_THORNS = [
  { name: 'eh_thorn_5', x: 141, y: 424, w: 174, h: 132, root: [87, 66.5], reach: 155, delay: 0.35 },
  { name: 'eh_thorn_3', x: 247, y: 588, w: 307, h: 392, root: [73, 100], reach: 393, delay: 0.2 },
  { name: 'eh_thorn_9', x: 608, y: 256, w: 288, h: 276, root: [25.2, 64.5], reach: 217, delay: 0.3 },
  { name: 'eh_thorn_8', x: 751, y: 582, w: 88, h: 109, root: [64.3, 58.8], reach: 84, delay: 0.45 },
  { name: 'eh_thorn_6', x: 767, y: 796, w: 104, h: 136, root: [30.4, 76], reach: 103, delay: 0.5 },
  { name: 'eh_thorn_7', x: 784, y: 912, w: 78, h: 68, root: [29.5, 100], reach: 71, delay: 0.55 },
  { name: 'eh_thorn_4', x: 601, y: 954, w: 99, h: 26, root: [49, 96.2], reach: 52, delay: 0.6 },
].map((t) => ({ ...t, grow: true, for: 'elphaba', dimFor: 'glinda' }))

// ---------- 글린다 hover ----------
// rest: hover PSD 위치에 둔 조각을 기본 PSD 위치로 되돌리는 변환
//   [a, b, c, d, tx%, ty%] → translate(tx%, ty%) matrix(a, b, c, d, 0, 0), 원점 = 레이어 왼쪽 위
//   스마트 오브젝트는 두 PSD의 변형 박스로, 픽셀 레이어는 픽셀 영역으로 계산
// pop: 새 비눗방울이 톡 생겨남 / unfurl: 새 리본이 dir 방향으로 펼쳐짐
// delay(초): hover 후 시작 시간
const G = { for: 'glinda', dimFor: 'elphaba' }

// 글린다 뒤 꾸밈 요소 — 기존 한 장(glinda_deco)을 조각으로 나눔
const GH_DECO = [
  { name: 'gh_deco_bubble_1', x: 1663, y: 566, w: 102, h: 106, rest: [0.95238, 0, 0, 0.95238, -0.6536, 0.0449], delay: 0.1 },
  { name: 'gh_deco_bubble_2', x: 1771, y: 805, w: 198, h: 235, rest: [0.95977, 0, 0, 0.95977, -3.0303, -4.764], delay: 0.15 },
  { name: 'gh_deco_light_1', x: 1421, y: 273, w: 45, h: 45 },
  { name: 'gh_deco_ribbon_mid2', x: 1824, y: 99, w: 248, h: 99, rest: [0.95737, 0, 0, 0.95737, -3.1457, 19.6144], delay: 0.1 },
  // 열기구: 화면 오른쪽 밖에서 150px 안쪽으로 들어옴
  { name: 'gh_balloon_1', x: 1658, y: 36, w: 145, h: 202, rest: [1, 0, 0, 1, 103.448, 0], delay: 0 },
  { name: 'gh_balloon_3', x: 1832, y: 82, w: 64, h: 121, rest: [1, 0, 0, 1, 234.375, 0], delay: 0.15 },
  { name: 'gh_balloon_2', x: 1645, y: 250, w: 74, h: 106, rest: [1, 0, 0, 1, 202.703, 0], delay: 0.08 },
  // 새로 생긴 리본 2개 + 비눗방울
  { name: 'gh_ribbon_mid', x: 1455, y: 344, w: 182, h: 215, unfurl: 'to bottom', delay: 0.45, newFor: true },
  { name: 'gh_ribbon_top', x: 1406, y: 136, w: 303, h: 222, unfurl: 'to right', delay: 0.3, newFor: true },
  { name: 'gh_deco_bubble_3', x: 1159, y: 313, w: 249, h: 269, pop: true, delay: 0.35, newFor: true },
].map(({ newFor, ...t }) => (newFor || t.rest ? { ...t, ...G } : { ...t, dimFor: 'elphaba' }))

const GH_BUBBLES = [
  { name: 'gh_bubble_big', x: 1829, y: 292, w: 278, h: 327, rest: [0.87963, 0, 0, 0.87963, -11.704, 8.9223], delay: 0.1 },
  { name: 'gh_bubble_a', x: 1464, y: 35, w: 224, h: 228, pop: true, delay: 0.25 },
  { name: 'gh_bubble_b', x: 1055, y: 138, w: 182, h: 210, pop: true, delay: 0.5 },
  { name: 'gh_bubble_c', x: 1002, y: 677, w: 256, h: 225, pop: true, delay: 0.65 },
].map((t) => ({ ...t, ...G }))

// '빛' 그룹(핀 라이트)에 새로 생긴 반짝이 3개 — 기존 light와 같은 방식(lighten)
const GH_LIGHTS = [
  { name: 'gh_light_0', x: 1121, y: 430, w: 34, h: 34, delay: 0.7 },
  { name: 'gh_light_1', x: 1535, y: 481, w: 45, h: 45, delay: 0.5 },
  { name: 'gh_light_2', x: 1177, y: 648, w: 45, h: 45, delay: 0.85 },
].map((t) => ({ ...t, ...G, blend: 'lighten', pop: true }))

// 새 반짝이 그림자: 반짝이는 lighten이라 그림자를 합칠 수 없어 따로 둠 — 같은 시간에, 반짝이 중심(origin %)에서 생겨남
const GH_LIGHT_SHADOWS = [
  { name: 'gh_light_0_shadow', x: 1100, y: 341, w: 81, h: 176, origin: [46.91, 60.23], delay: 0.7 },
  { name: 'gh_light_1_shadow', x: 1499, y: 448, w: 89, h: 111, origin: [65.73, 50.0], delay: 0.5 },
  { name: 'gh_light_2_shadow', x: 1146, y: 641, w: 110, h: 103, origin: [48.64, 28.64], delay: 0.85 },
].map((t) => ({ ...t, ...G, pop: true }))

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
  { name: 'thorn_base_3', x: 0, y: 671, w: 132, h: 143, hideFor: 'elphaba', dimFor: 'glinda' },
  ...EH_THORNS_MORPH,
  ...EH_THORNS,
  // 글린다 hover PSD에는 달이 없음 → 글린다 hover 때 사라짐
  { name: 'moon', x: 339, y: 39, w: 111, h: 151, hideFor: 'glinda' },
  // 그림자: 요소별로 나눠 각 요소 이미지에 합쳐 둠 → 요소와 함께 움직이고 생겨남
  //   여기 남은 건 움직이지 않는 '빛 1'의 그림자 (PSD '그림자' 중 일부)
  { name: 'glinda_shadow', x: 1407, y: 286, w: 109, h: 117, dimFor: 'elphaba' },
  ...GH_DECO,

  // 스마트 오브젝트 원본(고해상도)을 변형 박스에 맞춤
  // 인물: PSD '엘파바 채도' / '글린다 채도'(채도 -70)를 이미지에 적용해 둠
  //       컬러 원본은 elphaba_color / glinda_color (hover 장면용)
  { name: 'logo', x: 684, y: 30, w: 551, h: 432, alt: 'Elphaba & Glinda' },
  // 글린다 hover: 글린다 뒤 빛 (SCREEN)
  { name: 'gh_glow', x: 1098, y: 0, w: 542, h: 530, blend: 'screen', fade: true, ...G },
  { name: 'glinda', x: 1115, y: 183, w: 753, h: 925, alt: '글린다', dimFor: 'elphaba' },
  // 글린다 hover: 반짝이 (PSD 레이어 19)
  { name: 'gh_fog', x: 983, y: 95, w: 930, h: 874, fade: true, ...G },
  // 엘파바 hover: 엘파바 뒤 빛 (SCREEN)
  { name: 'eh_glow', x: 362, y: 105, w: 369, h: 378, blend: 'screen', fade: true, for: 'elphaba' },
  { name: 'elphaba', x: 183, y: 117, w: 588, h: 882, alt: '엘파바', dimFor: 'glinda' },
  // 엘파바 hover: 안개 + 반짝이 (PSD 레이어 19, 20)
  { name: 'eh_fog', x: 0, y: 0, w: 980, h: 980, fade: true, for: 'elphaba' },
  { name: 'eh_fog2', x: 10, y: 79, w: 825, h: 846, fade: true, for: 'elphaba' },

  // 기본 글린다 몸 쪽에 드리운 옅은 그림자 (PSD '그림자_비눗방울' 중 비눗방울 몫을 뺀 나머지) — hover 땐 커진 글린다 그림자로 바뀜
  { name: 'bubble_shadow', x: 1114, y: 150, w: 803, h: 487, dimFor: 'elphaba', hideFor: 'glinda' },
  ...GH_BUBBLES,
  // 기존 반짝이 3개의 그림자 (PSD '그림자_ 빛' 중 일부) + 새 반짝이 그림자는 반짝이와 함께 톡 생겨남
  { name: 'light_shadow', x: 1744, y: 219, w: 161, h: 508, dimFor: 'elphaba' },
  ...GH_LIGHT_SHADOWS,
  // PSD '빛' 그룹은 핀 라이트 — 픽셀을 2c-1로 변환해 lighten으로 동일하게 재현
  { name: 'light', x: 1764, y: 71, w: 156, h: 637, blend: 'lighten', dimFor: 'elphaba' },
  ...GH_LIGHTS,
  // 긴 리본: 기존 리본(긴 리본 2)은 살짝 커지고, 그 끝에서 글린다 앞을 가로지르는 큰 리본이 펼쳐짐
  { name: 'gh_ribbon_shadow', x: 1037, y: 597, w: 896, h: 336, opacity: 0.6, unfurl: 'to left', delay: 0.35, ...G },
  { name: 'gh_ribbon_long', x: 1005, y: 549, w: 878, h: 258, unfurl: 'to left', delay: 0.3, ...G },
  { name: 'gh_ribbon_long2', x: 1808, y: 320, w: 527, h: 643, rest: [0.94757, 0, 0, 0.94757, -1.2436, 2.5114], delay: 0, ...G },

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
  glinda: {
    // 기본 → hover 박스: 1.142배 (chapter 02-글린다 hover.psd)
    base: { x: 1115, y: 183, w: 753, h: 925 },
    hover: { x: 1049.88, y: 103.6, w: 860.12, h: 1056.4 },
    // 커서 버튼: 엘파바와 같은 크기 (300×300 PSD → 180×180)
    cursor: { name: 'gh_cursor', size: 180 },
    // hover 때 글린다 뒤에 생기는 그림자 (PSD '그림자_글린다', hover 위치 기준) — 글린다와 함께 커짐
    shadow: { name: 'gh_glinda_shadow', x: 1075, y: 171, w: 849, h: 809, opacity: 0.702 },
  },
}

// 로고 → 인물 색상 로고 전환
// 색상 로고를 기존 로고 글자 영역에 정확히 겹쳐 놓고(aligned, 기존 로고 박스 대비 %),
// 색이 바뀌는 동안 PSD hover 위치로 살짝 이동 (글자 영역 base → hover, 원점 = 기존 글자 영역 왼쪽 위)
export const LOGO_ORIGIN = [2.417, 5.893]
export const LOGOS = {
  elphaba: {
    name: 'eh_logo',
    aligned: { left: -0.816, top: -1.379, width: 101.761, height: 98.717 },
    translate: [-0.976, -0.193],
    scale: [1.01722, 1.00308],
  },
  glinda: {
    name: 'gh_logo',
    aligned: { left: -0.816, top: -1.379, width: 101.761, height: 98.717 },
    translate: [-0.946, 0.016],
    scale: [1.01658, 1.00362],
  },
}
