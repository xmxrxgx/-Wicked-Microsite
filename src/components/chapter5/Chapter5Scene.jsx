import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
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

// Chapter 1로 돌아갈 때: 성을 향해 확대해서 Chapter 1 성과 같은 크기·자리에서 멈춤
//   Chapter 5 성(castle_* 레이어 묶음)과 Chapter 1 성의 폭·높이 비로 배율, 두 성 가운데가 겹치도록 기준점을 계산
//   (scale · (P5 − O) + O = P1) — 성 묶음 기준 1.546배, 기준점 스테이지 (955, 557)
const ZOOM = { scale: 1.546, origin: `${(955 / 1920) * 100}% ${(557 / 980) * 100}%`, duration: 1.8 }
// 확대가 거의 끝날 때부터 같은 자리에 Chapter 1 낮 장면이 서서히 나타남 (App.jsx) → 어두운 성이 그대로 밝아짐
const BRIGHTEN_AT = 1.6

// 페이지 맨 아래에서 더 내리려 할 때 (휠·터치·키보드)
const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
const NEXT_KEYS = new Set(['ArrowDown', 'PageDown', ' ', 'Spacebar', 'End'])

// phase: 'idle' 전환 전 / 'on' 전환이 끝나 등장 연출 재생 / 'off' 전환 구간으로 되돌아감 (Chapter4to5.jsx)
// onLoop: 연출을 다 본 뒤 아래로 더 스크롤하면 호출 (Chapter 1로 돌아감)
export default function Chapter5Scene({ phase = 'idle', onLoop }) {
  const [done, setDone] = useState(false)
  const stageRef = useRef(null)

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
  //   맨 아래에서 아래로 조금 더(휠 누적 OVERSCROLL) 밀면 성을 향해 확대 → 밝아지며 처음으로
  //   (확대·전환 중엔 스크롤 입력을 막음 — Chapter 1로 바뀌면 이 장면은 새로 그려지며 풀림)
  useEffect(() => {
    if (!done || !onLoop) return
    const OVERSCROLL = 120
    let acc = 0
    let resetTimer = 0
    let touchY = null
    let fired = false
    let tl = null
    const block = (e) => e.preventDefault()
    const fire = () => {
      if (fired) return
      fired = true
      window.addEventListener('wheel', block, { passive: false })
      window.addEventListener('touchmove', block, { passive: false })
      window.addEventListener('keydown', block)
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        onLoop()
        return
      }
      tl = gsap.timeline()
      // 제목·출연 정보·별은 흐려지며 사라지고, 성을 향해 확대
      //   ※ 장면 전체에 filter(밝기 등)를 걸면 확대 중에 Chrome이 장면을 그리지 못해 화면이 검게 깜빡임
      //     → 밝아지는 건 App.jsx에서 낮 장면을 겹쳐 서서히 나타나게 하고, 확대 전에 장면을 한 장의 레이어로 올려 둠(will-change)
      gsap.set(stageRef.current, { willChange: 'transform', transformOrigin: ZOOM.origin })
      tl.to('.chapter5-scene :is(.c5-credits, .layer-title)', { autoAlpha: 0, duration: 0.6, ease: 'power1.out' }, 0)
        .to('.t45-sky', { autoAlpha: 0, duration: 0.6, ease: 'power1.out' }, 0)
        .to(stageRef.current, { scale: ZOOM.scale, duration: ZOOM.duration, ease: 'power2.inOut' }, 0)
        .call(onLoop, null, BRIGHTEN_AT)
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
      tl?.kill()
      window.removeEventListener('wheel', block)
      window.removeEventListener('touchmove', block)
      window.removeEventListener('keydown', block)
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
        stageRef={stageRef}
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
