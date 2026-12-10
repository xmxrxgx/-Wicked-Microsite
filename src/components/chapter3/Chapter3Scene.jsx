import { Fragment, useEffect, useRef, useState } from 'react'
import { STAGE_W, toImageMap } from '../sceneUtils.js'
import PaperImg from '../PaperImg.jsx'
import { ACTS, BUTTONS } from './acts.js'
import useArrivalHold from './useArrivalHold.js'
import './Chapter3Scene.css'

const images = toImageMap(import.meta.glob('../../assets/chapter3/*.webp', { eager: true, import: 'default' }))

// 스테이지 px → 스테이지 너비 기준 단위 (화면 크기에 맞춰 함께 커지고 작아짐)
const u = (px) => `${(px / STAGE_W) * 100}cqw`
const box = ({ x, y, w, h }) => ({ left: u(x), top: u(y), width: u(w), height: u(h) })
const FULL = { x: 0, y: 0, w: 1920, h: 980 }

// 첫 줄 박스 위치: PSD 기준선에서 (줄 높이 / 2 + 글꼴별 보정)만큼 위
//   보정 = (ascent - descent) / 2 — Cormorant Garamond 0.3185, Noto Sans KR 0.436
const METRIC = { serif: 0.3185, sans: 0.436 }
const textBox = ({ x, baseline, size }, font, lineH = size * 1.2) => ({
  left: u(x),
  top: u(baseline - (lineH / 2 + METRIC[font] * size)),
  fontSize: u(size),
  lineHeight: u(lineH),
})

const Img = ({ l, className = '', style }) => (
  <img
    className={`c3-layer ${className}`}
    src={images[l.name]}
    alt={l.alt ?? ''}
    style={{ ...box(l), ...style }}
    draggable="false"
  />
)

// 등장 시작 위치: 무대(1920) 밖으로 완전히 나간 만큼, 자기 너비 대비 %
const enterFrom = ({ x, w, enter }) =>
  enter === 'left' ? `${-((x + w) / w) * 100 - 5}%` : `${((STAGE_W - x) / w) * 100 + 5}%`

// "ACT 01" — 'ACT '와 숫자 크기가 다름 (PSD 그대로)
const ActLabel = ({ label, spec, className }) => {
  const [word, num] = label.split(' ')
  return (
    <p
      className={`c3-text c3-act ${className}`}
      style={{
        ...textBox(spec, 'serif', spec.numSize * 1.2),
        // 줄 안에서 큰 숫자(numSize)가 기준선 위치를 정하므로, 그 크기로 첫 줄 위치를 맞춰야 PSD 기준선과 같아짐
        //   → 양옆 별 장식(요소1·2)과 세로 가운데가 맞음
        top: u(spec.baseline - (spec.numSize * 0.6 + METRIC.serif * spec.numSize)),
      }}
    >
      {word}
      {' '}
      <span style={{ fontSize: u(spec.numSize) }}>{num}</span>
    </p>
  )
}

const Lines = ({ spec, className }) => (
  <p className={`c3-text ${className}`} style={textBox(spec, 'sans', spec.gap)}>
    {spec.lines.map((line, i) => (
      <span key={i}>
        {line}
        <br />
      </span>
    ))}
  </p>
)

// 한 ACT 장면: 배경·인물·해설 → 무대 틀(PSD '장식물' + 클리핑된 black 10%) → 상단 리본 타이틀(PSD '타이틀')
//   ACT마다 한 덩어리로 겹쳐 두고 교차 전환
function ActScene({ act, active, entered }) {
  const { narration: n, ribbon: r } = act
  return (
    <div className={`c3-act-scene ${active ? 'is-active' : ''} ${entered ? 'is-entered' : ''}`} aria-hidden={!active}>
      <div className="c3-under">
        {/* 화면이 무대보다 가로로 길 때 양옆 틈을 배경 가장자리로 채움 (Chapter3Scene.css .c3-edge) */}
        {['is-left', 'is-right'].map((side) => (
          <div key={side} className={`c3-edge ${side}`} aria-hidden="true">
            <img src={images[act.layers[0].name]} alt="" draggable="false" />
          </div>
        ))}
        {act.layers.map((l) =>
          l.color ? (
            <Fragment key={l.name}>
              <div className="c3-layer" style={{ ...box(l), background: l.color }} />
              {/* 종이 질감: 무대 배경에만 (인물·무대 틀 제외) */}
              <div className="c3-layer c3-paper" style={box(FULL)}>
                <PaperImg />
              </div>
            </Fragment>
          ) : (
            <Img
              key={l.name}
              l={l}
              className={`c3-${l.name.replace(/^s\d_/, '')} ${l.enter ? 'c3-enter' : ''}`}
              style={l.enter && { '--from-x': enterFrom(l) }}
            />
          ),
        )}
        <div className="c3-narration">
          <Img l={n.box} />
          <Lines spec={n.text} className="c3-narration-text" />
        </div>
      </div>
      <img className="c3-layer c3-frame" src={images[act.frame]} alt="" style={box(FULL)} draggable="false" />
      <div className="c3-ribbon">
        <Img l={r.image} />
        {r.ornaments.map((o) => (
          <Img key={o.name} l={o} />
        ))}
        <ActLabel label={act.label} spec={r.act} className="c3-ribbon-act" />
        <p className="c3-text c3-title c3-ribbon-title" style={textBox(r.title, 'serif')}>
          {act.title}
        </p>
      </div>
    </div>
  )
}

export default function Chapter3Scene() {
  const rootRef = useRef(null)
  const [current, setCurrent] = useState(0)
  // Chapter 3가 화면에 절반쯤 들어오면 등장 연출 시작
  //   (Chapter 2 끝에선 무대 틀 윗부분만 보였으므로, 넘어오는 순간엔 인물·리본·해설이 모두 무대 밖에 있음)
  const [inView, setInView] = useState(false)
  // 도착하면 한 번 멈춤 — 다 불러오기 전에 Chapter 4로 지나가지 않도록
  useArrivalHold(rootRef)

  useEffect(() => {
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { threshold: 0.5 },
    )
    io.observe(rootRef.current)
    return () => io.disconnect()
  }, [])

  // Chapter 2 → 3 이음새: 무대 틀 윗부분 틈(장식물 실루엣 바깥)으로는 넘어오는 동안 Chapter 2가 비쳐 보이게
  //   배경을 위쪽 60px(= Chapter 2와 겹치는 높이)만큼 잘라 두었다가,
  //   Chapter 3가 화면 맨 위에 가까워지면(화면 높이 35% 지점 → 0) PSD처럼 배경이 채워짐
  useEffect(() => {
    const el = rootRef.current
    let raf = 0
    const update = () => {
      raf = 0
      const top = el.getBoundingClientRect().top
      const p = Math.min(1, Math.max(0, top / (window.innerHeight * 0.35)))
      el.style.setProperty('--c3-seam', String(p))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const goTo = (i) => {
    if (i === current || !ACTS[i].layers) return
    setCurrent(i)
  }

  return (
    <div ref={rootRef} className="scene chapter3-scene" aria-label="Chapter 3 — Elphaba & Glinda">
      <div className="scene-stage c3-stage">
        {ACTS.map(
          (a, i) =>
            a.layers && <ActScene key={a.id} act={a} active={i === current} entered={inView && i === current} />,
        )}

        <nav className="c3-buttons" aria-label="Chapter 3 장면 선택">
          {ACTS.map((a, i) => {
            const on = i === current
            const ready = !!a.layers
            const num = String(a.id).padStart(2, '0')
            return (
              <button
                key={a.id}
                type="button"
                className={`c3-btn ${on ? 'is-active' : ''} ${ready ? '' : 'is-pending'}`}
                style={box(BUTTONS[i])}
                onClick={() => goTo(i)}
                aria-pressed={on}
                aria-label={a.label}
                aria-disabled={!ready}
              >
                {/* chapter image/chapter 03 button: default 기본 / hover 마우스 올림 / active 보고 있는 장면 */}
                {['default', 'hover', 'active'].map((state) => (
                  <img
                    key={state}
                    className={`c3-btn-${state}`}
                    src={images[`btn_act${num}_${state}`]}
                    alt=""
                    draggable="false"
                  />
                ))}
              </button>
            )
          })}
        </nav>
      </div>
    </div>
  )
}
