import { STAGE_W, STAGE_H } from './sceneUtils.js'
import './Scene.css'

const pct = (v, total) => `${(v / total) * 100}%`

// PSD 레이어를 1920×980 스테이지 위에 좌표 그대로 쌓는 공통 장면
// layer: { name, x, y, w, h, blend?, opacity?, filter?, anim?, delay?, float?, style? }
export default function Scene({ layers, images, className = '', label, onAnimationEnd }) {
  return (
    <div className={`scene ${className}`} aria-label={label} onAnimationEnd={onAnimationEnd}>
      <div className="scene-stage">
        {layers.map((l) => (
          <div
            key={l.name}
            className={`scene-layer layer-${l.name} ${l.anim ? `anim-${l.anim}` : ''}`}
            style={{
              left: pct(l.x, STAGE_W),
              top: pct(l.y, STAGE_H),
              width: pct(l.w, STAGE_W),
              height: pct(l.h, STAGE_H),
              mixBlendMode: l.blend,
              filter: l.filter,
              '--o': l.opacity ?? 1,
              '--delay': `${l.delay ?? 0}s`,
              ...l.style,
            }}
          >
            <img
              src={images[l.name]}
              alt={l.alt ?? ''}
              className={l.float ? 'float' : undefined}
              draggable="false"
            />
          </div>
        ))}
      </div>
    </div>
  )
}

