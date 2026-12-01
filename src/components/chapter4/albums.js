// Chapter 4 — 앨범 (chapter 04.psd + 4-1 ~ 4-4 LP판.psd) — 원본 캔버스 1920 × 980 기준, px
//
// 배경(bgN): PSD '앨범N' 그룹 (하늘색 사각형 + 언덕) — 해당 앨범이 가운데 올 때 보임
// 커버·LP판: 'N LP판.psd'의 'LP판 커버' / 'LP판 ' + 'LP판 중앙'(판 가운데에 맞춰 한 장으로 합침)
// 노래: assets/chapter4/audio/albumN.m4a (AAC 128kbps, mp3·ogg·wav도 가능) — 파일이 없으면 판만 돌아감
//   노래 파일은 git에서 제외됨 (.gitignore) — 원본은 song/ 폴더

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

// 하단 네비게이션 점 (PSD '그룹 1' 타원 4개, 13px)
export const DOTS = [
  { x: 920, y: 840, size: 13 },
  { x: 943, y: 840, size: 13 },
  { x: 965, y: 840, size: 13 },
  { x: 989, y: 840, size: 13 },
]

// sky: 배경 위쪽 색 = 꺼진 점 색 / dot: 켜진 점 색
//   PSD엔 앨범1 색만 있어서, 나머지는 앨범1의 (언덕 → 켜진 점) 명도 차이만큼 각 언덕색을 어둡게 함
export const ALBUMS = [
  { id: 1, title: 'One Short Day', sky: '#bacb9a', dot: '#57794b' },
  { id: 2, title: 'Popular', sky: '#e5c5c1', dot: '#ab6f6d' },
  { id: 3, title: 'Dancing Through Life', sky: '#dbc3a1', dot: '#946c45' },
  { id: 4, title: 'Defying Gravity', sky: '#a3b5ab', dot: '#4e685e' },
]
