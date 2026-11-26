import { layers, STAGE_W, STAGE_H } from './layers.js'
import './Chapter1Scene.css'

const images = import.meta.glob('../../assets/chapter1/*.webp', {
  eager: true,
  import: 'default',
})
const src = (name) => images[`../../assets/chapter1/${name}.webp`]

const pct = (v, total) => `${(v / total) * 100}%`

// 구름이 화면 밖에서 들어오도록 자기 너비 대비 이동 거리(%) 계산
function cloudOffset({ x, w, anim }) {
  if (anim === 'cloud-left') return `${-((x + w) / w) * 100 - 10}%`
  if (anim === 'cloud-right') return `${((STAGE_W - x) / w) * 100 + 10}%`
  return undefined
}

export default function Chapter1Scene() {
  return (
    <section className="c1-hero" aria-label="WICKED — The Land of Oz">
      <div className="c1-stage">
        {layers.map((l) => (
          <div
            key={l.name}
            className={`c1-layer c1-${l.name} ${l.anim ? `anim-${l.anim}` : ''}`}
            style={{
              left: pct(l.x, STAGE_W),
              top: pct(l.y, STAGE_H),
              width: pct(l.w, STAGE_W),
              height: pct(l.h, STAGE_H),
              mixBlendMode: l.blend,
              '--o': l.opacity ?? 1,
              '--delay': `${l.delay ?? 0}s`,
              '--from-x': cloudOffset(l),
            }}
          >
            <img
              src={src(l.name)}
              alt={l.name === 'logo' ? 'WICKED' : ''}
              className={l.float ? 'float' : undefined}
              draggable="false"
            />
          </div>
        ))}
      </div>
    </section>
  )
}
