import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { STAGE_W } from '../sceneUtils.js'
import './CharacterPopup.css'

// 스테이지 px → 스테이지 너비 기준 단위 (화면 크기에 맞춰 함께 커지고 작아짐)
const u = (px) => `${(px / STAGE_W) * 100}cqw`
const boxStyle = ({ x, y, w, h, opacity }, ox = 0, oy = 0) => ({
  left: u(x - ox),
  top: u(y - oy),
  width: u(w),
  height: u(h),
  opacity,
})
// 텍스트 첫 줄 박스 위치: PSD 기준선(baseline)에서 줄 높이 가운데 + 글꼴 높이 보정(Pretendard)
const lineTop = (baseline, size, leading) => baseline - (leading / 2 + 0.3555 * size)

// 키보드 스크롤 양 (소개글 영역 높이 대비)
const PAGE_KEYS = { ArrowDown: 0.25, ArrowUp: -0.25, PageDown: 0.8, PageUp: -0.8, ' ': 0.8, Spacebar: 0.8 }

// 인물 팝업: 검정 80% 배경 + 프레임 + 고정된 인물·이름 + 스크롤되는 소개글과 스크롤바 + 닫기 버튼
export default function CharacterPopup({ data, open, images, onClose }) {
  const scrollRef = useRef(null)
  const closeRef = useRef(null)
  const [bar, setBar] = useState({ show: false, size: 1, pos: 0 })

  const { rect, title, body, view } = data
  const titleLeading = title.size * 1.2
  const lastBaseline = body.baseline + body.leading * (body.lines.length - 1)
  const contentH = lastBaseline + body.size * 0.3 + data.bottomPad - view.y

  // 스크롤바 위치/크기 계산
  const updateBar = () => {
    const el = scrollRef.current
    if (!el) return
    const max = el.scrollHeight - el.clientHeight
    setBar({ show: max > 1, size: el.clientHeight / el.scrollHeight, pos: max > 0 ? el.scrollTop / max : 0 })
  }

  // 열릴 때마다 맨 위에서 시작
  useLayoutEffect(() => {
    if (!open || !scrollRef.current) return
    scrollRef.current.scrollTop = 0
    updateBar()
  }, [open])

  // 열려 있는 동안: 페이지 스크롤 대신 소개글이 스크롤됨, Esc로 닫기
  useEffect(() => {
    if (!open) return
    closeRef.current?.focus({ preventScroll: true })
    const el = scrollRef.current
    const onWheel = (e) => {
      e.preventDefault()
      el.scrollTop += e.deltaY
    }
    const onTouch = (e) => {
      if (!el.contains(e.target)) e.preventDefault()
    }
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key in PAGE_KEYS) {
        e.preventDefault()
        el.scrollTop += PAGE_KEYS[e.key] * el.clientHeight
      }
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchmove', onTouch, { passive: false })
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', updateBar)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchmove', onTouch)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', updateBar)
    }
  }, [open, onClose])

  // 스크롤바 손잡이 드래그
  const onThumbDown = (e) => {
    e.preventDefault()
    const el = scrollRef.current
    const track = e.currentTarget.parentElement.getBoundingClientRect()
    const startY = e.clientY
    const startTop = el.scrollTop
    const max = el.scrollHeight - el.clientHeight
    const move = (ev) => {
      el.scrollTop = startTop + ((ev.clientY - startY) / (track.height * (1 - bar.size))) * max
    }
    const up = () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
  }
  // 트랙 클릭: 그 위치로 이동
  const onTrackDown = (e) => {
    if (e.target !== e.currentTarget) return
    const el = scrollRef.current
    const r = e.currentTarget.getBoundingClientRect()
    el.scrollTo({ top: ((e.clientY - r.top) / r.height) * el.scrollHeight - el.clientHeight / 2, behavior: 'smooth' })
  }

  const img = (l, ox, oy) => (
    <img
      key={l.name}
      className="pp-layer"
      src={images[l.name]}
      alt={l.alt ?? ''}
      style={boxStyle(l, ox, oy)}
      draggable="false"
    />
  )

  // 장면(스테이지)은 화면 비율에 따라 아래나 옆이 잘리므로, 팝업은 body에 띄워 화면 기준 정중앙에 둠
  return createPortal(
    <div
      className={`char-popup ${open ? 'is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={data.label}
      aria-hidden={!open}
      style={{ '--accent': data.accent }}
    >
      <div className="pp-dim" />
      <div className="pp-stage">
      <div className="pp-body">
        <div className="pp-rect" style={boxStyle(rect)} />
        {data.back.map((l) => img(l))}

        <div className="pp-front" style={boxStyle(rect)}>
          {data.front.map((l) => img(l, rect.x, rect.y))}
        </div>
        <p
          className="pp-title"
          style={{
            left: u(title.x),
            top: u(lineTop(title.baseline, title.size, titleLeading)),
            fontSize: u(title.size),
            lineHeight: u(titleLeading),
          }}
        >
          {title.name}
          <span className="pp-sep">{'  |  '}</span>
          {title.role}
        </p>

        <div
          ref={scrollRef}
          className="pp-scroll"
          style={boxStyle(view)}
          onScroll={updateBar}
          tabIndex={-1}
        >
          <div className="pp-content" style={{ height: u(contentH) }}>
            <p
              className="pp-text"
              style={{
                left: u(body.x - view.x),
                top: u(lineTop(body.baseline, body.size, body.leading) - view.y),
                fontSize: u(body.size),
                lineHeight: u(body.leading),
              }}
            >
              {body.lines.map((line, i) => (
                <span key={i}>
                  {line}
                  <br />
                </span>
              ))}
            </p>
          </div>
        </div>

        <div
          className={`pp-track ${bar.show ? 'is-visible' : ''}`}
          style={boxStyle(data.scrollbar)}
          onPointerDown={onTrackDown}
        >
          <div
            className="pp-thumb"
            style={{ height: `${bar.size * 100}%`, top: `${bar.pos * (1 - bar.size) * 100}%` }}
            onPointerDown={onThumbDown}
          />
        </div>
      </div>

      <button
        ref={closeRef}
        type="button"
        className="pp-close"
        style={boxStyle(data.close.box)}
        onClick={onClose}
        aria-label="닫기"
        tabIndex={open ? 0 : -1}
      >
        {data.close.layers.map((l) => (
          <img
            key={l.name}
            className={l.glow ? 'pp-close-glow' : undefined}
            src={images[l.name]}
            alt=""
            style={{ ...boxStyle(l, data.close.box.x, data.close.box.y), opacity: undefined, '--o': l.opacity ?? 1 }}
            draggable="false"
          />
        ))}
      </button>
      </div>
    </div>,
    document.body,
  )
}
