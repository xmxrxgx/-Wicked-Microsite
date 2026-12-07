// Chapter 4 — 앨범을 눌러 재생하는 동안 앨범 뒤에 나타나는 배경 효과 (원본 캔버스 1920 × 980 기준, px)
//
// 가운데 앨범 자리: x 650~1271, y 180~801 / 재생 중 LP판이 오른쪽으로 x≈1567까지 나옴
// 양옆 앨범: 왼쪽 x < 231, 오른쪽 x > 1686 (y 257~723) — 효과는 모두 앨범·LP판 뒤에 깔림
//
// 재료 (assets/chapter4/fx, 만든 방법은 각 항목 주석)
//   a1_cloud_N   chapter 01 구름(cloud_N, 질감 포함) — 표지 속 구름처럼 차분한 세이지 초록으로
//                cloud_7·3은 앨범 쪽 가장자리에 둥근 덩이를 덧붙여 이미지가 넓어짐 (cloud_3은 왼쪽으로 60px)
//   a1_balloon    chapter 01 열기구 (표지 속 연두 열기구와 같은 색)
//   a2_bubble_a~c chapter 02 글린다 물방울 — 바깥 분홍 번짐을 원형으로 잘라냄
//   a2_sparkle    chapter 02 글린다 반짝이(✦)
//   a3_curtain_l·r chapter 04 plus.psd '07 curtain' 오른쪽 커튼 — 청록을 표지 빨강으로, 바깥 끝을 곧게 채움, 왼쪽은 좌우 반전
//   a4_ribbon_a·b SVG 벡터로 직접 그린 비틀린 리본 (확대해도 선명) — 배경과 같은 차가운 초록 계열로 한층 깊게
//                 원본 PSD 리본은 743px짜리라 늘리면 흐려져서 새로 그림
//   음표는 그림 없이 SVG로 그림 (AlbumFx.jsx NOTE_PATHS, 색은 표지 글자 크림색)
//   별(✦)도 SVG (AlbumFx.jsx SHAPES.star, 색은 표지 분홍 STAR_COLOR)
//
// 항목
//   img: 이미지 이름 / note: 음표 모양(eighth·beamed·quarter) / shape: SVG 도형(star) + color / beam: 조명 빛줄기
//   x, y, w: 왼쪽 위 위치와 너비 (높이는 그림 비율대로)
//   flip: 좌우 뒤집기 / opacity: 투명도 (기본 1)
//   idle: 나타난 뒤 계속 움직이는 방식
//     bob     제자리에서 위아래로 둥둥 (amp: 움직이는 거리 px, dur: 한 번 오르내리는 시간 초)
//     drift   bob + 좌우로도 살짝 (구름)
//     twinkle 반짝반짝 커졌다 작아짐
//     glint   twinkle보다 은은하게 — 완전히 꺼지지 않음 (분홍 별)
//     sway    조명이 천천히 좌우로 흔들림 (amp: 각도 deg)
//   delay: 나타나는 순서 (초, 재생 시작 기준)
//   from: 나타날 때 출발 위치 (px, 지금 자리 기준) — 생략하면 앨범 가운데 쪽 뒤에서 밀려 나옴
//   pulse: 흐려졌다 원래 색으로 돌아오기를 천천히 반복 (리본·물방울 — 음표는 항상 반복)
//   reveal: 'wipe'면 왼쪽부터, 'wipe-left'면 오른쪽부터 그려지듯 나타남 (리본 — 앨범 쪽에서 바깥으로)

// 별 색: Popular 표지 분홍 (albums.js 주석의 표지 분홍과 같음)
const STAR_COLOR = '#bc4e57'

export const FX = {
  // One Short Day — chapter 01 구름이 양옆에 크게 깔려 둥둥, 열기구는 제자리에서 위아래로 둥둥
  //   왼쪽 구름은 왼쪽 밖에서, 오른쪽 구름은 오른쪽 밖에서 밀려 들어옴
  //   chapter 01 자리보다 270px 아래 — 구름 아랫부분은 화면(980) 밖으로 나가 잘림
  1: [
    { img: 'a1_cloud_6', x: 0, y: 297, w: 551, from: { x: -320, y: 0 }, idle: 'drift', amp: 8, dur: 11, delay: 0.1 },
    { img: 'a1_cloud_7', x: 0, y: 446, w: 721, from: { x: -360, y: 0 }, idle: 'drift', amp: 10, dur: 13, delay: 0 },
    { img: 'a1_cloud_8', x: 0, y: 784, w: 424, from: { x: -280, y: 0 }, idle: 'drift', amp: 7, dur: 9.5, delay: 0.25 },
    { img: 'a1_cloud_2', x: 1353, y: 305, w: 567, from: { x: 320, y: 0 }, idle: 'drift', amp: 8, dur: 12, delay: 0.1 },
    { img: 'a1_cloud_3', x: 1173, y: 452, w: 629, from: { x: 360, y: 0 }, idle: 'drift', amp: 10, dur: 10.5, delay: 0 },
    { img: 'a1_cloud_4', x: 1471, y: 652, w: 449, from: { x: 300, y: 0 }, idle: 'drift', amp: 8, dur: 9, delay: 0.2 },
    { img: 'a1_cloud_1', x: 1592, y: 861, w: 328, from: { x: 260, y: 0 }, idle: 'drift', amp: 6, dur: 8, delay: 0.35 },
    { img: 'a1_balloon', x: 1585, y: 70, w: 78, idle: 'bob', amp: 14, dur: 4.6, delay: 0.7 },
    { img: 'a1_balloon', x: 470, y: 120, w: 52, idle: 'bob', amp: 10, dur: 5.4, delay: 0.9, opacity: 0.9 },
  ],

  // Popular — 물방울이 화면 양 끝까지 둥실 퍼져 있고, 그 사이로 ✦ 반짝임
  2: [
    { img: 'a2_bubble_a', x: 25, y: 60, w: 104, pulse: true, idle: 'drift', amp: 14, dur: 6.8, delay: 0.3 },
    { img: 'a2_bubble_c', x: 245, y: 140, w: 46, pulse: true, idle: 'drift', amp: 10, dur: 5.1, delay: 0.6 },
    { img: 'a2_bubble_b', x: 470, y: 220, w: 92, pulse: true, idle: 'drift', amp: 14, dur: 5.8, delay: 0 },
    { img: 'a2_bubble_b', x: 385, y: 440, w: 50, pulse: true, idle: 'drift', amp: 10, dur: 4.8, delay: 0.5 },
    { img: 'a2_bubble_c', x: 535, y: 600, w: 70, pulse: true, idle: 'drift', amp: 12, dur: 5.2, delay: 0.3 },
    { img: 'a2_bubble_a', x: 290, y: 690, w: 92, pulse: true, idle: 'drift', amp: 12, dur: 6.2, delay: 0.4 },
    { img: 'a2_bubble_b', x: 110, y: 770, w: 72, pulse: true, idle: 'drift', amp: 12, dur: 5.6, delay: 0.7 },
    { img: 'a2_bubble_c', x: 30, y: 880, w: 46, pulse: true, idle: 'drift', amp: 8, dur: 4.6, delay: 0.9 },
    { img: 'a2_bubble_b', x: 1180, y: 60, w: 44, pulse: true, idle: 'drift', amp: 10, dur: 5.3, delay: 0.8 },
    { img: 'a2_bubble_c', x: 1430, y: 85, w: 54, pulse: true, idle: 'drift', amp: 10, dur: 5.5, delay: 0.6 },
    { img: 'a2_bubble_a', x: 1585, y: 120, w: 120, pulse: true, idle: 'drift', amp: 16, dur: 6.5, delay: 0.1 },
    { img: 'a2_bubble_b', x: 1760, y: 30, w: 82, pulse: true, idle: 'drift', amp: 12, dur: 6, delay: 0.5 },
    { img: 'a2_bubble_c', x: 1865, y: 175, w: 48, pulse: true, idle: 'drift', amp: 10, dur: 4.9, delay: 0.8 },
    { img: 'a2_bubble_a', x: 1605, y: 560, w: 78, pulse: true, idle: 'drift', amp: 12, dur: 6, delay: 0.4 },
    { img: 'a2_bubble_a', x: 1700, y: 755, w: 112, pulse: true, idle: 'drift', amp: 14, dur: 7, delay: 0.2 },
    { img: 'a2_bubble_c', x: 1850, y: 860, w: 56, pulse: true, idle: 'drift', amp: 10, dur: 5.4, delay: 0.7 },
    { img: 'a2_sparkle', x: 140, y: 210, w: 26, idle: 'twinkle', dur: 3, delay: 0.8 },
    { img: 'a2_sparkle', x: 570, y: 140, w: 34, idle: 'twinkle', dur: 2.6, delay: 0.5 },
    { img: 'a2_sparkle', x: 720, y: 115, w: 18, idle: 'twinkle', dur: 2.8, delay: 1.6 },
    { img: 'a2_sparkle', x: 600, y: 480, w: 22, idle: 'twinkle', dur: 2.3, delay: 1.2 },
    { img: 'a2_sparkle', x: 450, y: 700, w: 26, idle: 'twinkle', dur: 3.4, delay: 1.0 },
    { img: 'a2_sparkle', x: 250, y: 860, w: 22, idle: 'twinkle', dur: 2.7, delay: 1.3 },
    { img: 'a2_sparkle', x: 1300, y: 140, w: 28, idle: 'twinkle', dur: 3.1, delay: 0.9 },
    { img: 'a2_sparkle', x: 1655, y: 285, w: 20, idle: 'twinkle', dur: 3.2, delay: 1.1 },
    { img: 'a2_sparkle', x: 1630, y: 420, w: 30, idle: 'twinkle', dur: 2.9, delay: 0.7 },
    { img: 'a2_sparkle', x: 1810, y: 120, w: 24, idle: 'twinkle', dur: 2.5, delay: 1.0 },
    { img: 'a2_sparkle', x: 1510, y: 770, w: 22, idle: 'twinkle', dur: 2.5, delay: 1.4 },
    { img: 'a2_sparkle', x: 1880, y: 760, w: 24, idle: 'twinkle', dur: 3.3, delay: 1.2 },
    // 표지 분홍 별 (✦)
    { shape: 'star', color: STAR_COLOR, x: 60, y: 200, w: 42, idle: 'glint', dur: 2.9, delay: 0.9 },
    { shape: 'star', color: STAR_COLOR, x: 330, y: 90, w: 45, idle: 'glint', dur: 3.3, delay: 0.6 },
    { shape: 'star', color: STAR_COLOR, x: 620, y: 55, w: 36, idle: 'glint', dur: 2.7, delay: 1.1 },
    { shape: 'star', color: STAR_COLOR, x: 420, y: 330, w: 42, idle: 'glint', dur: 3.0, delay: 1.4 },
    { shape: 'star', color: STAR_COLOR, x: 265, y: 560, w: 36, idle: 'glint', dur: 2.6, delay: 1.0 },
    { shape: 'star', color: STAR_COLOR, x: 620, y: 760, w: 45, idle: 'glint', dur: 3.4, delay: 1.3 },
    { shape: 'star', color: STAR_COLOR, x: 1360, y: 55, w: 39, idle: 'glint', dur: 3.1, delay: 0.8 },
    { shape: 'star', color: STAR_COLOR, x: 1520, y: 225, w: 51, idle: 'glint', dur: 2.8, delay: 0.7 },
    { shape: 'star', color: STAR_COLOR, x: 1755, y: 235, w: 33, idle: 'glint', dur: 3.5, delay: 1.5 },
    { shape: 'star', color: STAR_COLOR, x: 1640, y: 680, w: 39, idle: 'glint', dur: 2.9, delay: 1.2 },
    { shape: 'star', color: STAR_COLOR, x: 1330, y: 840, w: 42, idle: 'glint', dur: 3.2, delay: 1.6 },
    { shape: 'star', color: STAR_COLOR, x: 1780, y: 925, w: 33, idle: 'glint', dur: 2.6, delay: 1.1 },
  ],

  // Dancing Through Life — 커튼이 양옆에서 들어와 화면 양 끝에 붙어 깔리고,
  //   좌우 위 끝에서 조명이 대각선으로 앨범을 비춤
  //   커튼은 PSD보다 조금 키우고(같은 크기로 좌우 대칭) 바깥쪽 끝이 화면 끝(0 / 1920)을 살짝 넘게 둠
  3: [
    { img: 'a3_curtain_l', x: -6, y: 0, w: 440, from: { x: -460, y: 0 }, delay: 0 },
    { img: 'a3_curtain_r', x: 1486, y: 0, w: 440, from: { x: 460, y: 0 }, delay: 0 },
    // 빛줄기: origin(빛이 나오는 점)에서 target(앨범 쪽)을 향해, spread는 끝쪽 폭
    { beam: true, origin: { x: 230, y: -60 }, target: { x: 900, y: 640 }, spread: 380, idle: 'sway', amp: 2.5, dur: 7, delay: 0.5, opacity: 0.8 },
    { beam: true, origin: { x: 1690, y: -60 }, target: { x: 1020, y: 640 }, spread: 380, idle: 'sway', amp: 2.5, dur: 8, delay: 0.7, opacity: 0.8 },
  ],

  // Defying Gravity — 초록 리본이 양옆 앨범 뒤까지 그려지듯 나타나 화면을 채우고, 음표들이 양 끝까지 퍼져 둥둥
  4: [
    { img: 'a4_ribbon_a', x: -90, y: 70, w: 720, reveal: 'wipe-left', pulse: true, idle: 'bob', amp: 8, dur: 9.5, delay: 0.1 },
    // 세로로 선 리본: 왼쪽 앨범(x < 231) 뒤에 숨기고 아래 말린 끝과 위 꼬리 끝만 살짝 보이게
    { img: 'a4_ribbon_b', x: -120, y: 220, w: 420, flip: true, reveal: 'wipe-left', pulse: true, idle: 'bob', amp: 8, dur: 9, delay: 0.2 },
    { img: 'a4_ribbon_a', x: 80, y: 735, w: 640, flip: true, reveal: 'wipe-left', pulse: true, idle: 'bob', amp: 6, dur: 10, delay: 0.4, opacity: 0.9 },
    { img: 'a4_ribbon_a', x: 1250, y: 60, w: 600, flip: true, reveal: 'wipe', pulse: true, idle: 'bob', amp: 8, dur: 8, delay: 0 },
    { img: 'a4_ribbon_b', x: 1560, y: 300, w: 470, reveal: 'wipe', pulse: true, idle: 'bob', amp: 8, dur: 8.5, delay: 0.3 },
    { note: 'eighth', x: 90, y: 150, w: 50, idle: 'bob', amp: 12, dur: 4.7, delay: 1.0 },
    { note: 'beamed', x: 450, y: 225, w: 60, idle: 'bob', amp: 12, dur: 5.2, delay: 1.0, opacity: 0.85 },
    // 세로 리본을 왼쪽 앨범 뒤로 보낸 빈 자리 (왼쪽 앨범 ~ 가운데 앨범 사이)
    //   음표가 많으면 시선이 쏠려서 양옆 위·가운데·아래에 하나씩 정도만 둠
    { note: 'eighth', x: 470, y: 395, w: 48, idle: 'bob', amp: 12, dur: 4.6, delay: 1.3 },
    { note: 'quarter', x: 330, y: 545, w: 40, idle: 'bob', amp: 10, dur: 5.7, delay: 1.4 },
    { note: 'beamed', x: 230, y: 790, w: 56, idle: 'bob', amp: 12, dur: 5.6, delay: 1.5 },
    { note: 'beamed', x: 1600, y: 300, w: 62, idle: 'bob', amp: 14, dur: 5, delay: 0.8 },
    { note: 'eighth', x: 1615, y: 520, w: 46, idle: 'bob', amp: 12, dur: 4.2, delay: 1.1 },
    { note: 'eighth', x: 1760, y: 115, w: 52, idle: 'bob', amp: 12, dur: 4.5, delay: 1.2 },
    { note: 'beamed', x: 1790, y: 790, w: 58, idle: 'bob', amp: 12, dur: 5.4, delay: 1.3 },
  ],
}

// 음표 색: 표지 글자 크림색
export const NOTE_COLOR = '#f6e4b4'
