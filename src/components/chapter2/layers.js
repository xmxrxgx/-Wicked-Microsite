// chapter 02.psd 레이어 좌표 (원본 캔버스 1920 × 980 기준, px)
// 배열 순서 = 쌓이는 순서 (아래 → 위). PSD 레이어 순서와 동일하게 유지할 것.

export const layers = [
  { name: 'bg', x: 0, y: 0, w: 1920, h: 980 },
  { name: 'ground', x: 348, y: 636, w: 1109, h: 344 },
  { name: 'road', x: 853, y: 664, w: 228, h: 291 },
  { name: 'pink_cloud', x: 433, y: 33, w: 1487, h: 947 },
  { name: 'green_cloud', x: 0, y: 10, w: 1018, h: 970 },
  { name: 'grass', x: 627, y: 420, w: 670, h: 272 },
  { name: 'thorns', x: 0, y: 121, w: 746, h: 821 },
  { name: 'moon', x: 339, y: 39, w: 111, h: 151 },
  { name: 'glinda_shadow', x: 1407, y: 286, w: 513, h: 694 },
  { name: 'glinda_deco', x: 1421, y: 45, w: 499, h: 935 },

  // 스마트 오브젝트 원본(고해상도)을 변형 박스에 맞춤
  // 인물: PSD '엘파바 채도' / '글린다 채도'(채도 -70)를 이미지에 적용해 둠
  //       컬러 원본은 elphaba_color / glinda_color (hover 장면용)
  { name: 'logo', x: 684, y: 30, w: 551, h: 432, alt: 'Elphaba & Glinda' },
  { name: 'glinda', x: 1115, y: 183, w: 753, h: 925, alt: '글린다' },
  { name: 'elphaba', x: 183, y: 117, w: 588, h: 882, alt: '엘파바' },

  { name: 'bubble_shadow', x: 1114, y: 100, w: 806, h: 880 },
  { name: 'bubble', x: 1851, y: 360, w: 69, h: 188 },
  { name: 'light_shadow', x: 1744, y: 39, w: 176, h: 689 },
  // PSD '빛' 그룹은 핀 라이트 — 픽셀을 2c-1로 변환해 lighten으로 동일하게 재현
  { name: 'light', x: 1764, y: 71, w: 156, h: 637, blend: 'lighten' },
  { name: 'ribbon', x: 1802, y: 715, w: 118, h: 205 },

  { name: 'grain', x: 0, y: 0, w: 1920, h: 980, blend: 'overlay', opacity: 0.2 },
]
