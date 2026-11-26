import Scene from '../Scene.jsx'
import { toImageMap } from '../sceneUtils.js'
import { layers } from './layers.js'

const images = toImageMap(
  import.meta.glob('../../assets/chapter2/*.webp', { eager: true, import: 'default' }),
)

export default function Chapter2Scene() {
  return (
    <Scene
      className="chapter2-scene"
      label="Elphaba & Glinda"
      layers={layers}
      images={images}
    />
  )
}
