import { STAGE_W, toImageMap } from '../sceneUtils.js'
import { FX, NOTE_COLOR } from './albumFx.js'
import './AlbumFx.css'

const images = toImageMap(import.meta.glob('../../assets/chapter4/fx/*.{webp,svg}', { eager: true, import: 'default' }))

const u = (px) => `${(px / STAGE_W) * 100}cqw`

// 가운데 앨범 중심 — 따로 출발 위치(from)가 없으면 이쪽(앨범 뒤)에서 밀려 나옴
const CENTER = { x: 960, y: 490 }
const PUSH = 0.3

// 음표 (viewBox 0 0 44 48) — 표지 속 음표처럼 둥근 머리 + 기둥 + 꼬리
const NOTE_PATHS = {
  quarter: (
    <>
      <ellipse cx="13" cy="38" rx="9" ry="6.5" transform="rotate(-22 13 38)" />
      <rect x="19.2" y="6" width="2.8" height="32" rx="1.2" />
    </>
  ),
  eighth: (
    <>
      <ellipse cx="13" cy="38" rx="9" ry="6.5" transform="rotate(-22 13 38)" />
      <rect x="19.2" y="6" width="2.8" height="32" rx="1.2" />
      <path d="M20.5 6c2 7 13 9 11.5 22-1.2-7-6-9.6-11.5-10.5z" />
    </>
  ),
  beamed: (
    <>
      <ellipse cx="9" cy="40" rx="7.5" ry="5.4" transform="rotate(-22 9 40)" />
      <ellipse cx="33" cy="35" rx="7.5" ry="5.4" transform="rotate(-22 33 35)" />
      <rect x="14.2" y="9" width="2.4" height="31" rx="1" />
      <rect x="38.2" y="4" width="2.4" height="31" rx="1" />
      <path d="M14.2 9 40.6 3.4v6.2L14.2 15.2z" />
    </>
  ),
}

// 별 (viewBox 0 0 32 40) — 표지 속 별(✦)처럼 세로로 긴 네 꼭짓점
const SHAPES = {
  star: { viewBox: '0 0 32 40', path: 'M16 0C17.2 13 21 18.6 32 20 21 21.4 17.2 27 16 40 14.8 27 11 21.4 0 20 11 18.6 14.8 13 16 0Z' },
}

// 음표·리본: 흐려졌다 원래 색으로 돌아오기를 반복 — 항목마다 빠르기·시작 시점을 달리해서 늘 어떤 건 진하고 어떤 건 연함
//   리본은 크기가 커서 더 천천히
const pulseStyle = (index, slow) => {
  const dur = (slow ? 6 : 3.2) + (index % 4) * (slow ? 1.1 : 0.75)
  return { '--pdur': `${dur}s`, '--pphase': `${-((index * 1.3) % dur)}s` }
}

function Item({ it, index }) {
  const style = { '--d': `${it.delay ?? 0}s`, '--o': it.opacity ?? 1 }
  // 계속 움직이는 효과는 항목마다 시작 시점을 엇갈리게 (모두 같이 움직이면 기계적으로 보임)
  const idle = it.idle && {
    '--amp': it.idle === 'sway' ? `${it.amp}deg` : u(it.amp ?? 10),
    '--dur': `${it.dur ?? 5}s`,
    '--phase': `${-((index * 0.37 * (it.dur ?? 5)) % (it.dur ?? 5))}s`,
  }

  if (it.beam) {
    const dx = it.target.x - it.origin.x
    const dy = it.target.y - it.origin.y
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI
    const len = Math.hypot(dx, dy) * 1.15
    return (
      <div
        className="c4-fx-item c4-fx-beam"
        style={{
          ...style,
          left: u(it.origin.x),
          top: u(it.origin.y - it.spread / 2),
          width: u(len),
          height: u(it.spread),
          '--t-on': `rotate(${angle}deg)`,
          // 조명이 비스듬히 위에서 내려와 앨범을 가리킴
          '--t-off': `rotate(${angle + (dx > 0 ? -14 : 14)}deg)`,
        }}
      >
        <div className={`c4-fx-idle idle-${it.idle}`} style={idle || undefined} />
      </div>
    )
  }

  const cx = it.x + it.w / 2
  const cy = it.y + it.w / 2
  const from = it.from ?? { x: (CENTER.x - cx) * PUSH, y: (CENTER.y - cy) * PUSH }
  const content = it.note ? (
    <svg viewBox="0 0 44 48" fill={NOTE_COLOR} aria-hidden="true">
      {NOTE_PATHS[it.note]}
    </svg>
  ) : it.shape ? (
    <svg className={`c4-fx-shape is-${it.shape}`} viewBox={SHAPES[it.shape].viewBox} fill={it.color} aria-hidden="true">
      <path d={SHAPES[it.shape].path} />
    </svg>
  ) : (
    <img src={images[it.img]} alt="" draggable="false" />
  )
  return (
    <div
      className={`c4-fx-item ${it.reveal ? `reveal-${it.reveal}` : ''}`}
      style={{
        ...style,
        left: u(it.x),
        top: u(it.y),
        width: u(it.w),
        // 리본은 제자리에서 그려지기만 함
        '--t-off': it.reveal ? 'none' : `translate(${u(from.x)}, ${u(from.y)}) scale(0.9)`,
        '--t-on': 'none',
      }}
    >
      <div className={`c4-fx-idle ${it.idle ? `idle-${it.idle}` : ''}`} style={idle || undefined}>
        <div
          className={`c4-fx-art ${it.flip ? 'is-flip' : ''} ${it.note || it.pulse ? 'is-pulse' : ''}`}
          style={it.note || it.pulse ? pulseStyle(index, it.pulse) : undefined}
        >
          {content}
        </div>
      </div>
    </div>
  )
}

// activeId: 재생 중인 가운데 앨범 id (없으면 null) — 그 앨범 효과만 나타나고 나머지는 사라짐
export default function AlbumFx({ activeId }) {
  return (
    <div className="c4-fx" aria-hidden="true">
      {Object.entries(FX).map(([id, items]) => (
        <div key={id} className={`c4-fx-set ${Number(id) === activeId ? 'is-on' : ''}`}>
          {items.map((it, i) => (
            <Item key={i} it={it} index={i} />
          ))}
        </div>
      ))}
    </div>
  )
}
