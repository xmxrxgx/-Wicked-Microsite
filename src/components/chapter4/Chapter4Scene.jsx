import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { STAGE_W, toImageMap } from '../sceneUtils.js'
import PaperImg from '../PaperImg.jsx'
import { ALBUMS, ARROWS, DISC, SLOTS } from './albums.js'
import './Chapter4Scene.css'

const images = toImageMap(import.meta.glob('../../assets/chapter4/*.webp', { eager: true, import: 'default' }))
// 노래 파일은 넣어 둔 것만 잡힘 (없으면 빈 객체)
const songs = toImageMap(
  import.meta.glob('../../assets/chapter4/audio/*.{mp3,m4a,ogg,wav}', { eager: true, import: 'default' }),
)

const N = ALBUMS.length
const u = (px) => `${(px / STAGE_W) * 100}cqw`
const pctOf = (v, total) => `${(v / total) * 100}%`

// 가운데 앨범 기준으로 i번째 앨범이 놓일 자리: 0 가운데 / ±1 양옆 / ±2 화면 밖 (dir: 넘긴 방향)
const offsetOf = (i, cur, dir) => {
  const d = (i - cur + N) % N
  if (d === 0) return 0
  if (d === 1) return 1
  if (d === N - 1) return -1
  return dir < 0 ? -2 : 2
}

// 가운데 자리 박스를 기준으로 다른 자리까지의 이동·축소 (GSAP transform, 기준점 왼쪽 위)
const C = SLOTS[0]
const slotVars = (o) => {
  const s = SLOTS[o]
  return {
    xPercent: ((s.x - C.x) / C.size) * 100,
    yPercent: ((s.y - C.y) / C.size) * 100,
    scale: s.size / C.size,
  }
}

const DUR = 0.8
// 돌아오는 스크롤이 이 시간(ms) 안에 끝나야 재생 (도중에 다시 내려가면 취소)
const RETURN_MS = 2000

// leaving: Chapter 5로 넘어가는 중 (Chapter4to5.jsx) — 노래를 서서히 끔
//   이때도 앨범이 아직 보이면 누를 수 있음: onReturn으로 Chapter 4 자리에 돌아온 뒤 재생
// onCurrentChange: 가운데 앨범이 바뀔 때 (넘어갈 때 별로 날아갈 커버를 맞추기 위함)
export default function Chapter4Scene({ leaving = false, onCurrentChange, onReturn }) {
  const rootRef = useRef(null)
  const albumRefs = useRef([])
  const prevOffsets = useRef(null)
  const audios = useRef({})
  const [current, setCurrent] = useState(0)
  const [dir, setDir] = useState(1)
  const [playing, setPlaying] = useState(false)

  const offsets = ALBUMS.map((_, i) => offsetOf(i, current, dir))

  // ---------- 앨범 자리 이동 ----------
  //   같은 쪽 안에서는 바로 미끄러지고, 반대쪽으로 넘어가는 앨범은 화면 밖으로 나갔다가 반대편에서 들어옴
  //   자기 트윈만 멈춤 (killTweensOf는 Chapter 4 → 5 전환 타임라인 안의 앨범 트윈까지 지워 버림)
  const moves = useRef([])
  useLayoutEffect(() => {
    const prev = prevOffsets.current
    offsets.forEach((to, i) => {
      const el = albumRefs.current[i]
      const from = prev?.[i]
      if (from === undefined) {
        gsap.set(el, { ...slotVars(to), transformOrigin: '0 0' })
        return
      }
      if (from === to) return
      moves.current[i]?.kill()
      if (from * to < 0) {
        const tl = gsap.timeline()
        tl.to(el, { ...slotVars(Math.sign(from) * 2), duration: DUR / 2, ease: 'power2.in' })
        tl.set(el, slotVars(Math.sign(to) * 2))
        if (Math.abs(to) !== 2) tl.to(el, { ...slotVars(to), duration: DUR / 2, ease: 'power2.out' })
        moves.current[i] = tl
        return
      }
      moves.current[i] = gsap.to(el, { ...slotVars(to), duration: DUR, ease: 'power2.inOut' })
    })
    prevOffsets.current = offsets
    // offsets는 current·dir에서 계산됨
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, dir])

  useEffect(() => {
    onCurrentChange?.(current)
  }, [current, onCurrentChange])

  // ---------- 노래 ----------
  const getAudio = (i) => {
    const key = `album${ALBUMS[i].id}`
    if (!songs[key]) return null
    if (!audios.current[key]) {
      const a = new Audio(songs[key])
      a.addEventListener('ended', () => setPlaying(false))
      audios.current[key] = a
    }
    return audios.current[key]
  }

  const stopAudio = (i, rewind) => {
    const a = getAudio(i)
    if (!a) return
    a.pause()
    if (rewind) a.currentTime = 0
  }

  // 가운데 앨범 클릭: LP판이 반 나오며 돌고 노래 재생 / 다시 누르면 멈추고 판이 들어감 (이어서 재생)
  const startPlay = () => {
    const a = getAudio(current)
    if (a) {
      gsap.killTweensOf(a) // 떠나며 줄어들던 소리가 남아 있으면 취소
      a.volume = 1
      a.play().catch(() => {})
    }
    setPlaying(true)
  }
  const returnClickAt = useRef(-Infinity)
  const togglePlay = () => {
    if (leaving) {
      returnClickAt.current = performance.now()
      onReturn?.()
      return
    }
    if (playing) {
      stopAudio(current, false)
      setPlaying(false)
    } else {
      startPlay()
    }
  }

  const changeTo = (d) => {
    stopAudio(current, true)
    setPlaying(false)
    setDir(d)
    setCurrent((current + d + N) % N)
  }
  const step = (d) => !leaving && changeTo(d)
  // 양옆 앨범 클릭: 전환이 막 시작된 자리면 Chapter 4 자리로 돌아가며 넘김
  const onSideClick = (d) => {
    if (leaving) onReturn?.()
    changeTo(d)
  }
  // 휠 리스너(한 번만 등록)에서 최신 step을 부르기 위함
  const stepRef = useRef(step)
  useLayoutEffect(() => {
    stepRef.current = step
  })

  // ---------- 가로 스크롤 ----------
  // 트랙패드 좌우 스와이프·Shift+휠: 한 번의 제스처에 한 장씩 넘김
  //   관성으로 이어지는 휠 이벤트가 멈추고(WHEEL_IDLE) 넘김 애니메이션도 끝나야 다음 장으로
  //   세로 스크롤은 그대로 페이지가 내려감
  useEffect(() => {
    const el = rootRef.current
    const WHEEL_IDLE = 180
    const STEP_MIN = 30
    let locked = false
    let lockedAt = 0
    let idleTimer = 0
    let acc = 0
    const release = () => {
      const wait = DUR * 1000 - (performance.now() - lockedAt)
      if (wait > 0) idleTimer = setTimeout(release, wait)
      else {
        locked = false
        acc = 0
      }
    }
    const onWheel = (e) => {
      const dx = e.deltaX || (e.shiftKey ? e.deltaY : 0)
      if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return
      e.preventDefault() // 브라우저 뒤로가기 스와이프 방지
      clearTimeout(idleTimer)
      idleTimer = setTimeout(release, WHEEL_IDLE)
      if (locked) return
      acc += dx
      if (Math.abs(acc) < STEP_MIN) return
      locked = true
      lockedAt = performance.now()
      stepRef.current(Math.sign(acc))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      el.removeEventListener('wheel', onWheel)
      clearTimeout(idleTimer)
    }
  }, [])

  // 터치·마우스로 끌어서 넘기기 (왼쪽으로 끌면 다음 앨범)
  //   끌었을 땐 손을 뗄 때 생기는 클릭(재생·이동)을 무시
  const drag = useRef(null)
  const SWIPE_MIN = 50
  const onPointerDown = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    drag.current = { x: e.clientX, y: e.clientY, moved: false }
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (d && !d.moved && Math.abs(e.clientX - d.x) > 10) d.moved = true
  }
  const onPointerUp = (e) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) >= SWIPE_MIN && Math.abs(dx) > Math.abs(e.clientY - d.y)) step(dx < 0 ? 1 : -1)
  }
  const onClickCapture = (e) => {
    if (drag.current?.moved) {
      e.stopPropagation()
      e.preventDefault()
    }
    drag.current = null
  }

  // Chapter 5로 넘어가기 시작하면 노래를 0.6초 동안 줄이며 멈추고 판을 넣음
  useEffect(() => {
    if (!leaving) {
      // 앨범을 눌러서 돌아온 경우: 이어서 재생
      if (performance.now() - returnClickAt.current < RETURN_MS) startPlay()
      returnClickAt.current = -Infinity
      return
    }
    Object.values(audios.current).forEach((a) => {
      if (a.paused) return
      gsap.to(a, {
        volume: 0,
        duration: 0.6,
        ease: 'power1.out',
        onComplete: () => {
          a.pause()
          a.volume = 1
          setPlaying(false)
        },
      })
    })
    // 떠나거나 돌아오는 순간에만 실행
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving])

  // 챕터가 화면에서 벗어나면 멈춤
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) {
        Object.values(audios.current).forEach((a) => a.pause())
        setPlaying(false)
      }
    })
    io.observe(rootRef.current)
    return () => io.disconnect()
  }, [])

  useEffect(() => () => Object.values(audios.current).forEach((a) => a.pause()), [])

  const album = ALBUMS[current]

  return (
    <div
      ref={rootRef}
      className="scene chapter4-scene"
      aria-label="Chapter 4 — 앨범"
      style={{ '--c4-sky': album.sky, '--c4-accent': album.accent }}
    >
      <div
        className="scene-stage c4-stage"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (drag.current = null)}
        onClickCapture={onClickCapture}
      >
        {/* 배경: 가운데 앨범에 맞춰 교차 전환 */}
        {ALBUMS.map((a, i) => (
          <img
            key={a.id}
            className={`c4-bg ${i === current ? 'is-active' : ''}`}
            src={images[`bg${a.id}`]}
            alt=""
            draggable="false"
          />
        ))}

        {/* 종이 질감 (PSD 오버레이 10%): 앨범1은 PSD 원본 색, 나머지는 무채색 — 배경과 함께 교차 전환 */}
        {[true, false].map((tint) => (
          <div key={String(tint)} className={`c4-paper ${tint === (current === 0) ? 'is-active' : ''}`}>
            <PaperImg tint={tint} />
          </div>
        ))}

        {ALBUMS.map((a, i) => {
          const o = offsets[i]
          const center = o === 0
          // 넘어가는 중이면 바로 판을 넣음 (소리는 위에서 서서히 꺼짐)
          const on = center && playing && !leaving
          return (
            <div
              key={a.id}
              ref={(el) => (albumRefs.current[i] = el)}
              className={`c4-album ${center ? 'is-center' : ''} ${on ? 'is-playing' : ''}`}
              style={{ left: u(C.x), top: u(C.y), width: u(C.size), height: u(C.size), zIndex: center ? 3 : 2 }}
              aria-hidden={Math.abs(o) === 2}
            >
              {/* LP판: 커버 뒤에 숨어 있다가 재생하면 오른쪽으로 반 나옴 */}
              <div
                className="c4-disc"
                style={{
                  left: pctOf(DISC.x, DISC.cover),
                  top: pctOf(DISC.y, DISC.cover),
                  width: pctOf(DISC.size, DISC.cover),
                  height: pctOf(DISC.size, DISC.cover),
                }}
              >
                <img className="c4-disc-spin" src={images[`disc${a.id}`]} alt="" draggable="false" />
              </div>
              <button
                type="button"
                className="c4-cover"
                tabIndex={Math.abs(o) === 2 ? -1 : 0}
                onClick={() => (center ? togglePlay() : onSideClick(o))}
                aria-label={center ? `${a.title} ${on ? '일시정지' : '재생'}` : `${a.title}로 이동`}
                aria-pressed={center ? on : undefined}
              >
                <img src={images[`cover${a.id}`]} alt="" draggable="false" />
              </button>
            </div>
          )
        })}

        <nav className="c4-nav" aria-label="Chapter 4 앨범 넘기기">
          {ARROWS.items.map(({ dir: d, x, label }) => (
            <button
              key={d}
              type="button"
              className={`c4-arrow ${d < 0 ? 'is-prev' : 'is-next'}`}
              style={{
                left: u(x),
                '--y': u(ARROWS.y),
                '--y-min': u(C.y + C.size + ARROWS.hit / 2),
                '--hit': u(ARROWS.hit),
                '--icon': u(ARROWS.size),
              }}
              onClick={() => step(d)}
              aria-label={label}
            >
              {/* chapter4 Frame.png(19px)을 같은 모양의 벡터로 — 커져도 선명하고 색을 바꿀 수 있음 */}
              <svg viewBox="0 0 19 19" aria-hidden="true">
                <path d="M2.5 9.25H16.3M10.3 3.25L16.3 9.25L10.3 15.25" />
              </svg>
            </button>
          ))}
        </nav>
      </div>
    </div>
  )
}
