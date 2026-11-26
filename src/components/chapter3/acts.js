// Chapter 3 — 인형극 무대 (chapter 03-1.psd / 03-2 / 03-3) — 원본 캔버스 1920 × 980 기준, px
//
// 하단 ACT 버튼은 모든 장면이 같이 씀
// ACT마다 바뀌는 것: 배경, 인물, 해설 박스, 무대 틀(장식물), 상단 리본 타이틀
//   ACT 01 무대 틀(bg.webp)은 Chapter 2 끝에서 윗부분이 먼저 보이는 이미지
//
// 텍스트: baseline = 첫 줄 기준선 y, x = 가운데 정렬 기준 / gap = 줄 사이 간격(px)
//   PSD 해설은 빈 줄을 사이에 둔 문단이라 실제 줄 간격 = 행간 × 2

// 하단 ACT 버튼 (PSD 'button' 그룹: act 0N-active / act 0N-default, 650×220 → 325×110)
export const BUTTONS = [
  { x: 239, y: 853, w: 325, h: 110 },
  { x: 798, y: 851, w: 325, h: 110 },
  { x: 1356, y: 851, w: 325, h: 110 },
]

export const ACTS = [
  {
    id: 1,
    label: 'ACT 01',
    title: 'The First Encounter',
    frame: 'bg',
    // 장면 레이어 (아래 → 위). dim: PSD 'black 10%'
    // enter: 장면 시작 때 무대 밖(left/right)에서 걸어 들어와 PSD 위치에 멈춤
    layers: [
      { name: 's1_bg', x: 0, y: 0, w: 1920, h: 980 },
      { name: 'dim', x: 0, y: 0, w: 1920, h: 980, color: 'rgba(0, 0, 0, 0.1)' },
      { name: 's1_glinda', x: 1114, y: 228, w: 251, h: 638, alt: '글린다', enter: 'right' },
      { name: 's1_elphaba', x: 570, y: 229, w: 270, h: 638, alt: '엘파바', enter: 'left' },
    ],
    // 해설 박스 + 문구
    narration: {
      box: { name: 'narration_box', x: 550, y: 672, w: 816, h: 198 },
      text: {
        x: 960,
        baseline: 741.32,
        size: 22,
        gap: 32,
        lines: [
          '모든 것이 달랐던 엘파바와 글린다.',
          '시즈 대학교에서 마주한 두 사람은',
          '아직 서로가 어떤 존재가 될지 알지 못했다.',
        ],
      },
    },
    // 상단 리본 타이틀
    ribbon: {
      image: { name: 's1_ribbon', x: 511, y: 11, w: 901, h: 241 },
      act: { x: 961.36, baseline: 110.74, size: 20, numSize: 31 },
      ornaments: [
        { name: 'title_orn_l', x: 890, y: 92, w: 22, h: 25 },
        { name: 'title_orn_r', x: 1009, y: 92, w: 22, h: 25 },
      ],
      title: { x: 957.01, baseline: 157.32, size: 44 },
    },
  },
  {
    // chapter 03-2.psd — 글린다가 왼쪽, 엘파바가 오른쪽
    id: 2,
    label: 'ACT 02',
    title: 'Beyond Differences',
    frame: 's2_frame',
    layers: [
      { name: 's2_bg', x: 0, y: 0, w: 1920, h: 980 },
      { name: 'dim', x: 0, y: 0, w: 1920, h: 980, color: 'rgba(0, 0, 0, 0.1)' },
      { name: 's2_glinda', x: 523, y: 198, w: 321, h: 677, alt: '글린다', enter: 'left' },
      { name: 's2_elphaba', x: 1084, y: 183, w: 306, h: 692, alt: '엘파바', enter: 'right' },
    ],
    narration: {
      box: { name: 'narration_box_2', x: 552, y: 608, w: 816, h: 220 },
      text: {
        x: 960.01,
        baseline: 690.32,
        size: 22,
        gap: 32,
        lines: [
          '하나의 공간을 함께하게 된 두 사람.',
          '서로를 이해하기엔 너무나 달랐지만,',
          '그들의 이야기는 조금씩 가까워지고 있었다.',
        ],
      },
    },
    ribbon: {
      image: { name: 's2_ribbon', x: 510, y: 0, w: 901, h: 255 },
      act: { x: 961.36, baseline: 110.74, size: 20, numSize: 31 },
      ornaments: [
        { name: 's2_orn_l', x: 890, y: 92, w: 22, h: 25 },
        { name: 's2_orn_r', x: 1009, y: 92, w: 22, h: 25 },
      ],
      title: { x: 960.01, baseline: 157.32, size: 44 },
    },
  },
  {
    // chapter 03-3.psd — 엘파바가 왼쪽, 글린다가 오른쪽
    id: 3,
    label: 'ACT 03',
    title: 'A Dance of Friendship',
    frame: 's3_frame',
    layers: [
      { name: 's3_bg', x: 0, y: 0, w: 1920, h: 980 },
      { name: 'dim', x: 0, y: 0, w: 1920, h: 980, color: 'rgba(0, 0, 0, 0.1)' },
      { name: 's3_glinda', x: 953, y: 134, w: 410, h: 802, alt: '글린다', enter: 'right' },
      { name: 's3_elphaba', x: 559, y: 139, w: 377, h: 802, alt: '엘파바', enter: 'left' },
    ],
    narration: {
      box: { name: 'narration_box_3', x: 550, y: 669, w: 816, h: 201 },
      // ※ PSD 해설 문구가 ACT 02와 같음 (그대로 적용)
      text: {
        x: 960.01,
        baseline: 746.32,
        size: 22,
        gap: 32,
        lines: [
          '하나의 공간을 함께하게 된 두 사람.',
          '서로를 이해하기엔 너무나 달랐지만,',
          '그들의 이야기는 조금씩 가까워지고 있었다.',
        ],
      },
    },
    ribbon: {
      image: { name: 's3_ribbon', x: 510, y: 0, w: 900, h: 251 },
      act: { x: 961.36, baseline: 110.74, size: 20, numSize: 31 },
      ornaments: [
        { name: 's3_orn_l', x: 890, y: 92, w: 22, h: 25 },
        { name: 's3_orn_r', x: 1009, y: 92, w: 22, h: 25 },
      ],
      title: { x: 957.01, baseline: 157.32, size: 44 },
    },
  },
]
