// Chapter 4 — 앨범 (chapter 04.psd + 4-1 ~ 4-4 LP판.psd) — 원본 캔버스 1920 × 980 기준, px
//
// 배경(bgN): PSD '앨범N' 그룹 (하늘색 사각형 + 언덕) — 해당 앨범이 가운데 올 때 보임
// 커버·LP판: 'N LP판.psd'의 'LP판 커버' / 'LP판 ' + 'LP판 중앙'(판 가운데에 맞춰 한 장으로 합침)
// 노래: assets/chapter4/audio/albumN.m4a (AAC 128kbps, mp3·ogg·wav도 가능) — 파일이 없으면 판만 돌아감
//   원본은 song/ 폴더 (git에서 제외)

// 앨범 자리 (PSD 스마트 오브젝트 위치). 가운데 = 4-1, 오른쪽 = 4-2, 왼쪽 = 4-4
//   ±2: 화면 밖 대기 자리 (넘길 때 들어오고 나가는 쪽)
export const SLOTS = {
  0: { x: 650, y: 180, size: 621 },
  1: { x: 1686, y: 257, size: 465 },
  [-1]: { x: -234, y: 257, size: 465 },
  2: { x: 2300, y: 257, size: 465 },
  [-2]: { x: -840, y: 257, size: 465 },
}

// LP판 위치: 'N LP판.psd'에서 커버(964px) 기준 — 판 왼쪽 509, 위 22, 지름 914
//   PSD는 판이 반 나온 상태(재생 중) 그대로
export const DISC = { x: 509, y: 22, size: 914, cover: 964 }

// 하단 네비게이션 버튼 (chapter image/chapter 04 button.png — 왼쪽·오른쪽 버튼을 잘라 btn_prev·btn_next.webp로)
//   x·y는 버튼 그림 박스의 중심, 어느 앨범이든 같은 자리 / w·h: 그림 크기(= 누르는 영역)
//   크기는 예전 화살표(38px, y 846)보다 살짝 크게 — 가운데 초록 원 ≈ 46px
//   두 버튼 가운데 초록 원이 화면 가운데(960)를 기준으로 ±67px에 대칭으로 오도록 x를 맞춤
//   (그림 속 원은 왼쪽 버튼에선 오른쪽(56.6%), 오른쪽 버튼에선 왼쪽(42.5%)으로 치우쳐 있음)
export const ARROWS = {
  w: 110,
  h: 64,
  y: 846,
  items: [
    { dir: -1, x: 886, img: 'btn_prev', label: '이전 앨범' },
    { dir: 1, x: 1035, img: 'btn_next', label: '다음 앨범' },
  ],
}

// sky: 배경 위쪽 색
// accent: 앨범 대표 색 (키보드 초점 테두리) — 각 표지에서 뽑은 진한 색, 언덕색과 대비 4:1 이상
//   Popular는 표지에 진한 색이 없어서 표지 분홍(#bc4e57)을 같은 색조로 어둡게 함
export const ALBUMS = [
  { id: 1, title: 'One Short Day', sky: '#bacb9a', accent: '#06452b' },
  { id: 2, title: 'Popular', sky: '#e5c5c1', accent: '#861f2b' },
  { id: 3, title: 'Dancing Through Life', sky: '#dbc3a1', accent: '#5c0f12' },
  { id: 4, title: 'Defying Gravity', sky: '#a3b5ab', accent: '#152617' },
]
