import { useEffect, useRef, useState } from 'react'
import Scene from '../Scene.jsx'
import { STAGE_W, STAGE_H, toImageMap } from '../sceneUtils.js'
import { layers, CHARACTERS, LOGO_ELPHABA } from './layers.js'
import './Chapter2Scene.css'

const images = toImageMap(
  import.meta.glob('../../assets/chapter2/*.webp', { eager: true, import: 'default' }),
)

const pct = (v) => `${v}%`

// 인물 기본 → hover 박스 변환 (균일 확대 + 고정점)
function charTransform({ base, hover }) {
  const s = hover.w / base.w
  const ox = (hover.x - s * base.x) / (1 - s) // 확대해도 움직이지 않는 점
  const oy = (hover.y - s * base.y) / (1 - s)
  return {
    transformOrigin: `${((ox - base.x) / base.w) * 100}% ${((oy - base.y) / base.h) * 100}%`,
    '--hover-transform': `scale(${s.toFixed(4)})`,
  }
}
const L = LOGO_ELPHABA
const logoInnerStyle = {
  transformOrigin: `${L.origin[0]}% ${L.origin[1]}%`,
  '--hover-transform': `translate(${L.translate[0]}%, ${L.translate[1]}%) scale(${L.scale[0]}, ${L.scale[1]})`,
}

// 레이어 데이터 → Scene 레이어 (hover 관련 클래스/변수, 인물·로고 전환용 내용)
const sceneLayers = layers.map((l) => {
  const cls = []
  const style = {}
  if (l.grow) {
    cls.push('thorn-grow')
    style['--rx'] = pct(l.root[0])
    style['--ry'] = pct(l.root[1])
    style['--reach'] = `${(l.reach / STAGE_W) * 100}cqw`
    style['--grow-delay'] = `${l.delay}s`
  }
  if (l.morph) {
    // 레이어는 hover 위치에 두고, 평소엔 기본 위치/크기로 줄여 둠 (원점: 레이어 왼쪽 위)
    const [f0x, f0y, f1x, f1y] = l.from
    const [t0x, t0y, t1x, t1y] = l.to
    const sx = (f1x - f0x) / (t1x - t0x)
    const sy = (f1y - f0y) / (t1y - t0y)
    const dx = f0x + (l.x - t0x) * sx - l.x
    const dy = f0y + (l.y - t0y) * sy - l.y
    cls.push('thorn-morph')
    style['--rest-transform'] = `translate(${(dx / l.w) * 100}%, ${(dy / l.h) * 100}%) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`
    style['--grow-delay'] = `${l.delay}s`
  }
  if (l.hoverOnly) cls.push('hover-only')
  if (l.fade) cls.push('hover-fade')
  if (l.for) cls.push(`for-${l.for}`)
  if (l.hideFor) cls.push(`hide-for-${l.hideFor}`)
  if (l.dimFor) cls.push(`dim-for-${l.dimFor}`)

  let content
  if (l.name === 'elphaba') {
    content = (
      <div className="char-inner elphaba-inner" style={charTransform(CHARACTERS.elphaba)}>
        <img src={images.elphaba} alt={l.alt} draggable="false" />
        <img src={images.elphaba_color} alt="" className="char-color" draggable="false" />
      </div>
    )
  }
  if (l.name === 'logo') {
    const a = L.aligned
    content = (
      <div className="logo-inner" style={logoInnerStyle}>
        <img src={images.logo} alt={l.alt} draggable="false" />
        <img
          src={images.eh_logo}
          alt=""
          className="logo-elphaba"
          style={{ left: pct(a.left), top: pct(a.top), width: pct(a.width), height: pct(a.height) }}
          draggable="false"
        />
      </div>
    )
  }
  return { ...l, className: cls.join(' '), style, content }
})

// 인물 실루엣(알파)으로 hover 판정 — 작게 줄인 마스크를 한 번 만들어 둠
function useAlphaMask(src, width = 160, dilate = 3) {
  const ref = useRef(null)
  useEffect(() => {
    const img = new Image()
    img.src = src
    img.onload = () => {
      const w = width
      const h = Math.round((img.naturalHeight / img.naturalWidth) * w)
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      const ctx = c.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(img, 0, 0, w, h)
      const data = ctx.getImageData(0, 0, w, h).data
      const solid = new Uint8Array(w * h)
      for (let i = 0; i < w * h; i++) solid[i] = data[i * 4 + 3] > 40 ? 1 : 0
      // 가장자리에서 깜빡이지 않도록 살짝 넓힘
      const mask = new Uint8Array(w * h)
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          let on = 0
          for (let dy = -dilate; dy <= dilate && !on; dy++) {
            for (let dx = -dilate; dx <= dilate && !on; dx++) {
              const xx = x + dx
              const yy = y + dy
              if (xx >= 0 && yy >= 0 && xx < w && yy < h && solid[yy * w + xx]) on = 1
            }
          }
          mask[y * w + x] = on
        }
      }
      ref.current = { w, h, mask }
    }
  }, [src, width, dilate])
  return ref
}

function hitTest(maskRef, box, sx, sy) {
  const m = maskRef.current
  if (!m) return false
  const u = (sx - box.x) / box.w
  const v = (sy - box.y) / box.h
  if (u < 0 || v < 0 || u >= 1 || v >= 1) return false
  return m.mask[Math.floor(v * m.h) * m.w + Math.floor(u * m.w)] === 1
}

export default function Chapter2Scene() {
  const stageRef = useRef(null)
  const cursorRef = useRef(null)
  const [hover, setHover] = useState(null) // null | 'elphaba'
  // 한 번 hover한 인물의 가시는 계속 남겨 둠 (hover를 풀어도 움츠러들지 않음)
  const [grown, setGrown] = useState(() => new Set())
  const hoverRef = useRef(null)
  const elphabaMask = useAlphaMask(images.elphaba)

  // 커서 버튼: 마우스를 부드럽게 따라옴
  const target = useRef({ x: 0, y: 0 })
  const pos = useRef({ x: 0, y: 0 })
  useEffect(() => {
    let raf
    const tick = () => {
      pos.current.x += (target.current.x - pos.current.x) * 0.25
      pos.current.y += (target.current.y - pos.current.y) * 0.25
      if (cursorRef.current) {
        cursorRef.current.style.left = `${(pos.current.x / STAGE_W) * 100}%`
        cursorRef.current.style.top = `${(pos.current.y / STAGE_H) * 100}%`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const updateHover = (next) => {
    if (hoverRef.current === next) return
    hoverRef.current = next
    setHover(next)
    if (next) setGrown((g) => (g.has(next) ? g : new Set(g).add(next)))
  }

  const onPointerMove = (e) => {
    const r = stageRef.current.getBoundingClientRect()
    const sx = ((e.clientX - r.left) / r.width) * STAGE_W
    const sy = ((e.clientY - r.top) / r.height) * STAGE_H
    // 처음 들어올 땐 기본 크기 실루엣, hover 중엔 커진 실루엣으로 판정 (경계에서 깜빡임 방지)
    const ch = CHARACTERS.elphaba
    const box = hoverRef.current === 'elphaba' ? ch.hover : ch.base
    const hit = hitTest(elphabaMask, box, sx, sy)
    if (hit && hoverRef.current !== 'elphaba') {
      // 커서가 엉뚱한 곳에서 날아오지 않도록 들어오는 지점에서 시작
      pos.current = { x: sx, y: sy }
    }
    target.current = { x: sx, y: sy }
    updateHover(hit ? 'elphaba' : null)
  }

  const cursor = hover ? CHARACTERS[hover].cursor : CHARACTERS.elphaba.cursor

  return (
    <Scene
      className={`chapter2-scene ${hover ? `c2-hover-${hover}` : ''} ${[...grown].map((c) => `c2-grown-${c}`).join(' ')}`}
      label="Elphaba & Glinda"
      layers={sceneLayers}
      images={images}
      stageRef={stageRef}
    >
      <div
        className={`c2-hit ${hover ? 'is-hovering' : ''}`}
        onPointerMove={onPointerMove}
        onPointerLeave={() => updateHover(null)}
      />
      <img
        ref={cursorRef}
        className={`c2-cursor ${hover ? 'is-visible' : ''}`}
        src={images[cursor.name]}
        alt="View character"
        style={{ width: `${(cursor.size / STAGE_W) * 100}%` }}
        draggable="false"
      />
    </Scene>
  )
}
