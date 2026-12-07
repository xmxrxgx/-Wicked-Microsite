import { useEffect, useRef, useState } from 'react'
import Scene from '../Scene.jsx'
import { STAGE_W, toImageMap } from '../sceneUtils.js'
import { insertAfter, paperLayer, paperLayerOn } from '../paperLayers.jsx'
import { layers, REPLAY_LOGO_DELAY } from './layers.js'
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

// 되돌아온 장면: 로고 말고는 등장이 이미 끝난 상태로 시작 (시작 시간을 인트로 길이보다 더 앞으로 당김)
const replayLayers = sceneLayers.map((l) => {
  if (l.name === 'logo') return { ...l, delay: REPLAY_LOGO_DELAY }
  return l.anim ? { ...l, delay: -10 } : l
})

// 인트로가 끝난 뒤의 장면: 미리 합친 이미지 1장 + 계속 움직이는 열기구
// 레이어 27장(블렌드 모드 6장 포함)을 그대로 크게 확대하면 Chrome GPU 합성에서
// 흰 사각형 타일이 생기며 깨지므로, 스크롤 확대는 합친 이미지로 함.
// ※ flat.webp는 인트로 최종 화면(열기구 제외)을 브라우저에서 2배 해상도로 캡처한 것
//   — Chapter 1 레이어/디자인을 바꾸면 다시 만들어야 함
//
// 교체 순간에 이미지를 불러오면 디코딩되는 동안 화면이 초록 배경만 남아 깜빡이므로,
// 인트로 동안 투명하게 미리 올려 두고 → 디코딩이 끝나면 레이어 위로 겹쳐 나타난 뒤 → 레이어를 지움
// (쌓이는 순서는 Chapter1Scene.css의 z-index. DOM 순서를 바꾸면 열기구 애니메이션이 재시작됨)
const flatLayer = (state, content) => ({
  name: 'flat',
  x: 0,
  y: 0,
  w: 1920,
  h: 980,
  className: `is-${state}`,
  content,
})

// onIntroEnd: 마지막 로고 애니메이션이 끝나면 호출
// flat: true면 합친 이미지로 전환 (인트로 종료 후)
// replay: true면 로고만 떠오름 (Chapter 5에서 되돌아왔을 때)
// hideLogo: 로고 없이 (Chapter 5 → 1 전환 때 확대된 밤 성 위로 서서히 나타나는 낮 장면, App.jsx)
export default function Chapter1Scene({ onIntroEnd, flat = false, replay = false, hideLogo = false }) {
  const baseLayers = replay ? replayLayers : sceneLayers
  const introLayers = hideLogo ? baseLayers.filter((l) => l.name !== 'logo') : baseLayers
  const flatImg = useRef(null)
  // waiting(투명하게 대기) → showing(레이어 위로 나타나는 중) → done(합친 이미지 + 열기구만)
  const [state, setState] = useState(flat ? 'done' : 'waiting')

  useEffect(() => {
    if (!flat || state !== 'waiting') return
    let alive = true
    flatImg.current.decode().then(
      () => alive && setState('showing'),
      () => {}, // 이미지를 못 불러오면 기존 레이어를 그대로 둠
    )
    return () => {
      alive = false
    }
  }, [flat, state])

  const onAnimationEnd = (e) => {
    if (e.animationName === 'c1-logo') onIntroEnd?.()
    if (e.animationName === 'c1-flat') setState('done')
  }

  const flatContent = (
    <img ref={flatImg} src={images.flat} alt={state === 'done' ? 'WICKED' : ''} decoding="sync" draggable="false" />
  )

  return (
    <Scene
      onAnimationEnd={onAnimationEnd}
      className="chapter1-scene"
      label="WICKED — The Land of Oz"
      layers={[...(state === 'done' ? introLayers.filter((l) => l.name === 'balloon') : introLayers), flatLayer(state, flatContent)]}
      images={images}
    />
  )
}
