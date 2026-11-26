import Scene from '../Scene.jsx'
import { STAGE_W, toImageMap } from '../sceneUtils.js'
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

const sceneLayers = layers.map((l) => ({
  ...l,
  alt: l.name === 'logo' ? 'WICKED' : '',
  style: { '--from-x': cloudOffset(l) },
}))

export default function Chapter1Scene() {
  return (
    <Scene
      className="chapter1-scene"
      label="WICKED — The Land of Oz"
      layers={sceneLayers}
      images={images}
    />
  )
}
