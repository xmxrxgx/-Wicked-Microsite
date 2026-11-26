import { STAGE_W, STAGE_H } from './sceneUtils.js'
import './Scene.css'

const pct = (v, total) => `${(v / total) * 100}%`

// PSD 레이어를 1920×980 스테이지 위에 좌표 그대로 쌓는 공통 장면
// layer: { name, x, y, w, h, blend?, opacity?, filter?, anim?, delay?, float?, style?, className?, content? }
//   content: 기본 <img> 대신 넣을 내용 (여러 이미지를 겹쳐 전환할 때)
// children: 레이어 위에 얹을 요소 (hover 감지 영역, 커서 등)
export default function Scene({ layers, images, className = '', label, onAnimationEnd, stageRef, children }) {
  return (
    <div className={`scene ${className}`} aria-label={label} onAnimationEnd={onAnimationEnd}>
      <div className="scene-stage" ref={stageRef}>
        {layers.map((l) => (
          <div
            key={l.name}
            className={`scene-layer layer-${l.name} ${l.anim ? `anim-${l.anim}` : ''} ${l.className ?? ''}`}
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
            {l.content ?? (
              <img
                src={images[l.name]}
                alt={l.alt ?? ''}
                className={l.float ? 'float' : undefined}
                draggable="false"
              />
            )}
          </div>
        ))}
        {children}
      </div>
    </div>
  )
}
