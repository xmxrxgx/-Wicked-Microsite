import { useEffect, useState } from 'react'
import Scene from '../Scene.jsx'
import { STAGE_W, toImageMap } from '../sceneUtils.js'
import { insertAfter, paperLayer, paperLayerOn } from '../paperLayers.jsx'
import { CREDITS, OUTRO_DURATION, T, layers } from './layers.js'
import './Chapter5Scene.css'

const images = toImageMap(import.meta.glob('../../assets/chapter5/*.webp', { eager: true, import: 'default' }))

// 스테이지 px → 스테이지 너비 기준 단위 (화면 크기에 맞춰 함께 커지고 작아짐)
const u = (px) => `${(px / STAGE_W) * 100}cqw`
// Cormorant Garamond: 첫 줄 박스 위치 = 기준선 - (줄 높이 / 2 + (ascent - descent) / 2)
const SERIF_METRIC = 0.3185

// 구름이 화면 밖에서 들어오도록 자기 너비 대비 이동 거리(%) — Chapter 1과 같음
function cloudOffset({ x, w, anim }) {
  if (anim === 'cloud-left') return `${-((x + w) / w) * 100 - 10}%`
  if (anim === 'cloud-right') return `${((STAGE_W - x) / w) * 100 + 10}%`
  return undefined
}

// 종이 질감: 하늘·구름 위(성 아래) + 땅 — 전환 때 하늘·땅과 함께 나타남 (Chapter4to5.jsx)
const ground = layers.find((l) => l.name === 'ground')
const paperedLayers = insertAfter(
  insertAfter(layers, 'cloud_7', paperLayer),
  'ground',
  paperLayerOn(ground, images.ground),
)

const sceneLayers = paperedLayers.map((l) => ({ ...l, style: { '--from-x': cloudOffset(l), ...l.style } }))

// 페이지 맨 아래에서 더 내리려 할 때 (휠·터치·키보드)
const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
const NEXT_KEYS = new Set(['ArrowDown', 'PageDown', ' ', 'Spacebar', 'End'])

// phase: 'idle' 전환 전 / 'on' 전환이 끝나 등장 연출 재생 / 'off' 전환 구간으로 되돌아감 (Chapter4to5.jsx)
// onLoop: 연출을 다 본 뒤 아래로 더 스크롤하면 호출 (Chapter 1로 돌아감)
export default function Chapter5Scene({ phase = 'idle', onLoop }) {
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (phase !== 'on') return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const t = setTimeout(() => setDone(true), reduced ? 0 : OUTRO_DURATION * 1000)
    return () => {
      clearTimeout(t)
      setDone(false)
    }
  }, [phase])

  // ---------- 다음으로 = Chapter 1 ----------
  //   맨 아래에서 아래로 조금 더(휠 누적 OVERSCROLL) 밀면 처음으로
  useEffect(() => {
    if (!done || !onLoop) return
    const OVERSCROLL = 120
    let acc = 0
    let resetTimer = 0
    let touchY = null
    let fired = false
    const fire = () => {
      if (fired) return
      fired = true
      onLoop()
    }
    const onWheel = (e) => {
      if (e.deltaY <= 0 || !atBottom()) {
        acc = 0
        return
      }
      acc += e.deltaY
      clearTimeout(resetTimer)
      resetTimer = setTimeout(() => (acc = 0), 400)
      if (acc >= OVERSCROLL) fire()
    }
    const onTouchStart = (e) => {
      touchY = atBottom() ? e.touches[0].clientY : null
    }
    const onTouchMove = (e) => {
      if (touchY !== null && touchY - e.touches[0].clientY > 80) fire()
    }
    const onKey = (e) => NEXT_KEYS.has(e.key) && atBottom() && fire()
    window.addEventListener('wheel', onWheel, { passive: true })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      clearTimeout(resetTimer)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('keydown', onKey)
    }
  }, [done, onLoop])

  return (
      <Scene
        className={`chapter5-scene is-${phase}`}
        label="The Road Leads Back to Oz"
        layers={sceneLayers}
        images={images}
      >
        <div className="c5-credits">
          {CREDITS.map((c, i) => {
            const lineH = c.size * 1.2
            return (
              <p
                key={c.text}
                className="c5-credit"
                style={{
                  left: u(c.x),
                  top: u(c.baseline - (lineH / 2 + SERIF_METRIC * c.size)),
                  fontSize: u(c.size),
                  lineHeight: u(lineH),
                  fontWeight: c.weight,
                  letterSpacing: `${c.tracking / 1000}em`,
                  // 자간이 글자 뒤에도 붙으므로, 앞에도 같은 만큼 두어 가운데를 맞춤
                  paddingLeft: `${c.tracking / 1000}em`,
                  color: c.color,
                  '--delay': `${T.credits + T.creditGap * i}s`,
                }}
              >
                {c.text}
              </p>
            )
          })}
        </div>
      </Scene>
  )
}
