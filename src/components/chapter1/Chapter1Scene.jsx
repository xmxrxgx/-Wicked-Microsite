import Scene from '../Scene.jsx'
import { STAGE_W, toImageMap } from '../sceneUtils.js'
import { insertAfter, paperLayer, paperLayerOn } from '../paperLayers.jsx'
import { layers } from './layers.js'
import './Chapter1Scene.css'

const images = toImageMap(
  import.meta.glob('../../assets/chapter1/*.webp', { eager: true, import: 'default' }),
)

// 구름이 화면 밖에서 들어오도록 자기 너비 대비 이동 거리(%) 계산
function cloudOffset({ x, w, anim }) {
  if (anim === 'cloud-left') return `${-((x + w) / w) * 100 - 10}%`
  if (anim === 'cloud-right') return `${((STAGE_W - x) / w) * 100 + 10}%`
  return undefined
}

// 종이 질감: 하늘·구름 위(성·로고 아래) + 땅
const ground = layers.find((l) => l.name === 'ground')
const paperedLayers = insertAfter(
  insertAfter(layers, 'cloud_1', paperLayer),
  'ground',
  paperLayerOn(ground, images.ground),
)

const sceneLayers = paperedLayers.map((l) => ({
  ...l,
  alt: l.name === 'logo' ? 'WICKED' : '',
  style: { '--from-x': cloudOffset(l), ...l.style },
}))

// 인트로가 끝난 뒤의 장면: 미리 합친 이미지 1장 + 계속 움직이는 열기구
// 레이어 27장(블렌드 모드 6장 포함)을 그대로 크게 확대하면 Chrome GPU 합성에서
// 흰 사각형 타일이 생기며 깨지므로, 스크롤 확대는 합친 이미지로 함.
// ※ flat.webp는 인트로 최종 화면(열기구 제외)을 브라우저에서 2배 해상도로 캡처한 것
//   — Chapter 1 레이어/디자인을 바꾸면 다시 만들어야 함
const flatLayers = [
  { name: 'flat', x: 0, y: 0, w: 1920, h: 980, alt: 'WICKED' },
  sceneLayers.find((l) => l.name === 'balloon'),
]

// onIntroEnd: 마지막 로고 애니메이션이 끝나면 호출
// flat: true면 합친 이미지로 전환 (인트로 종료 후)
export default function Chapter1Scene({ onIntroEnd, flat = false }) {
  return (
    <Scene
      onAnimationEnd={(e) => e.animationName === 'c1-logo' && onIntroEnd?.()}
      className="chapter1-scene"
      label="WICKED — The Land of Oz"
      layers={flat ? flatLayers : sceneLayers}
      images={images}
    />
  )
}
