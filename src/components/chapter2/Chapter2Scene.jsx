import { useCallback, useEffect, useRef, useState } from 'react'
import Scene from '../Scene.jsx'
import { STAGE_W, STAGE_H, toImageMap } from '../sceneUtils.js'
import { insertAfter, paperLayer } from '../paperLayers.jsx'
import { layers, CHARACTERS, LOGOS, LOGO_ORIGIN } from './layers.js'
import { POPUPS } from './popups.js'
import CharacterPopup from './CharacterPopup.jsx'
import chapter3Bg from '../../assets/chapter3/bg.webp'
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
const logoTransform = ({ translate: t, scale: s }) => `translate(${t[0]}%, ${t[1]}%) scale(${s[0]}, ${s[1]})`
const logoInnerStyle = {
  transformOrigin: `${LOGO_ORIGIN[0]}% ${LOGO_ORIGIN[1]}%`,
  '--hover-elphaba': logoTransform(LOGOS.elphaba),
  '--hover-glinda': logoTransform(LOGOS.glinda),
}

// 인물 그림자: hover 위치 기준 박스를 기본 박스 안 좌표로 되돌려 둠 → 인물과 같이 커지면 PSD 위치에 맞음
function charShadowStyle({ base, hover, shadow }) {
  const s = hover.w / base.w
  const ox = (hover.x - s * base.x) / (1 - s)
  const oy = (hover.y - s * base.y) / (1 - s)
  const x = ox + (shadow.x - ox) / s
  const y = oy + (shadow.y - oy) / s
  return {
    left: pct(((x - base.x) / base.w) * 100),
    top: pct(((y - base.y) / base.h) * 100),
    width: pct((shadow.w / s / base.w) * 100),
    height: pct((shadow.h / s / base.h) * 100),
    '--o': shadow.opacity,
  }
}

// 인물 레이어: 흑백 이미지 위에 컬러 이미지를 겹쳐 두고 hover 때 컬러로 + 커짐
const charContent = (name, alt) => {
  const ch = CHARACTERS[name]
  return (
    <div className={`char-inner ${name}-inner`} style={charTransform(ch)}>
      {ch.shadow && (
        <img src={images[ch.shadow.name]} alt="" className="char-shadow" style={charShadowStyle(ch)} draggable="false" />
      )}
      <img src={images[name]} alt={alt} draggable="false" />
      <img src={images[`${name}_color`]} alt="" className="char-color" draggable="false" />
    </div>
  )
}

// 리본이 펼쳐지기 시작하는 쪽 (펼쳐지는 방향의 반대편)
const UNFURL_ORIGIN = { 'to left': '100% 50%', 'to right': '0% 50%', 'to bottom': '50% 0%' }

// 레이어 데이터 → Scene 레이어 (hover 관련 클래스/변수, 인물·로고 전환용 내용)
// 종이 질감: 하늘·땅·구름까지 (풀숲·가시·인물 아래)
const sceneLayers = insertAfter(layers, 'green_cloud', paperLayer).map((l) => {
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
  if (l.rest) {
    // 글린다 hover 조각: hover 위치에 두고, 평소엔 기본 PSD 위치로 되돌려 둠
    const [a, b, c, d, tx, ty] = l.rest
    cls.push('gh-morph')
    style['--rest-transform'] = `translate(${tx}%, ${ty}%) matrix(${a}, ${b}, ${c}, ${d}, 0, 0)`
  }
  if (l.pop) cls.push('gh-pop')
  if (l.origin) style.transformOrigin = `${l.origin[0]}% ${l.origin[1]}%`
  if (l.unfurl) {
    cls.push('gh-unfurl')
    style['--dir'] = l.unfurl
    style['--unfurl-origin'] = UNFURL_ORIGIN[l.unfurl]
  }
  if (l.fade) cls.push('hover-fade')
  if (l.for) cls.push(`for-${l.for}`)
  if (l.hideFor) cls.push(`hide-for-${l.hideFor}`)
  if (l.dimFor) cls.push(`dim-for-${l.dimFor}`)

  let content = l.content
  if (l.name in CHARACTERS) content = charContent(l.name, l.alt)
  if (l.name === 'logo') {
    content = (
      <div className="logo-inner" style={logoInnerStyle}>
        <img src={images.logo} alt={l.alt} draggable="false" />
        {Object.entries(LOGOS).map(([who, { name, aligned: a }]) => (
          <img
            key={who}
            src={images[name]}
            alt=""
            className={`logo-color logo-${who}`}
            style={{ left: pct(a.left), top: pct(a.top), width: pct(a.width), height: pct(a.height) }}
            draggable="false"
          />
        ))}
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
  const [hover, setHover] = useState(null) // null | 'elphaba' | 'glinda'
  // 커서 이미지는 마지막 hover 인물 유지 (사라지는 동안 다른 인물 커서로 바뀌지 않게)
  const [cursorChar, setCursorChar] = useState('elphaba')
  const hoverRef = useRef(null)
  // 인물을 누르면 팝업 (열려 있는 동안 배경은 hover 장면 그대로 멈춤)
  const [popup, setPopup] = useState(null) // null | 'elphaba' | 'glinda'
  const [lastPopup, setLastPopup] = useState('elphaba') // 닫히는 동안 내용 유지
  const popupRef = useRef(null)
  const masks = { elphaba: useAlphaMask(images.elphaba), glinda: useAlphaMask(images.glinda) }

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
    if (next) setCursorChar(next)
  }

  const onPointerMove = (e) => {
    if (popupRef.current) return
    const r = stageRef.current.getBoundingClientRect()
    const sx = ((e.clientX - r.left) / r.width) * STAGE_W
    const sy = ((e.clientY - r.top) / r.height) * STAGE_H
    // 처음 들어올 땐 기본 크기 실루엣, hover 중엔 커진 실루엣으로 판정 (경계에서 깜빡임 방지)
    // 지금 hover 중인 인물을 먼저 확인해 유지
    const cur = hoverRef.current
    const order = cur ? [cur, ...Object.keys(CHARACTERS).filter((w) => w !== cur)] : Object.keys(CHARACTERS)
    const hit =
      order.find((who) => {
        const ch = CHARACTERS[who]
        return hitTest(masks[who], hoverRef.current === who ? ch.hover : ch.base, sx, sy)
      }) ?? null
    if (hit && hoverRef.current !== hit) {
      // 커서가 엉뚱한 곳에서 날아오지 않도록 들어오는 지점에서 시작
      pos.current = { x: sx, y: sy }
    }
    target.current = { x: sx, y: sy }
    updateHover(hit)
  }

  const openPopup = () => {
    const who = hoverRef.current
    if (!who || !POPUPS[who]) return
    popupRef.current = who
    setPopup(who)
    setLastPopup(who)
  }
  // 닫기: 인물 누르기 전 상태로 (hover도 풀고, 다음 마우스 움직임부터 다시 판정)
  const closePopup = useCallback(() => {
    popupRef.current = null
    setPopup(null)
    hoverRef.current = null
    setHover(null)
  }, [])

  const cursor = CHARACTERS[cursorChar].cursor

  return (
    <Scene
      className={`chapter2-scene ${hover ? `c2-hover-${hover}` : ''}`}
      label="Elphaba & Glinda"
      layers={sceneLayers}
      images={images}
      stageRef={stageRef}
    >
      {/* Chapter 3 배경(위아래 장식물) 윗부분이 화면 맨 아래로 살짝 보임 (chapter 02-03.psd '장식물') */}
      <img className="c2-next-deco" src={chapter3Bg} alt="" draggable="false" />
      <div
        className={`c2-hit ${hover ? 'is-hovering' : ''}`}
        onPointerMove={onPointerMove}
        onPointerLeave={() => !popupRef.current && updateHover(null)}
        onClick={openPopup}
      />
      <img
        ref={cursorRef}
        className={`c2-cursor ${hover ? 'is-visible' : ''}`}
        src={images[cursor.name]}
        alt="View character"
        style={{ width: `${(cursor.size / STAGE_W) * 100}%` }}
        draggable="false"
      />
      <CharacterPopup data={POPUPS[lastPopup]} open={!!popup} images={images} onClose={closePopup} />
    </Scene>
  )
}
