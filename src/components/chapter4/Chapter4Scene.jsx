import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { STAGE_W, toImageMap } from '../sceneUtils.js'
import { ALBUMS, DISC, DOTS, SLOTS } from './albums.js'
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

export default function Chapter4Scene() {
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
  useLayoutEffect(() => {
    const prev = prevOffsets.current
    offsets.forEach((to, i) => {
      const el = albumRefs.current[i]
      const from = prev?.[i]
      gsap.killTweensOf(el)
      if (from === undefined) {
        gsap.set(el, { ...slotVars(to), transformOrigin: '0 0' })
        return
      }
      if (from === to) return
      if (from * to < 0) {
        const tl = gsap.timeline()
        tl.to(el, { ...slotVars(Math.sign(from) * 2), duration: DUR / 2, ease: 'power2.in' })
        tl.set(el, slotVars(Math.sign(to) * 2))
        if (Math.abs(to) !== 2) tl.to(el, { ...slotVars(to), duration: DUR / 2, ease: 'power2.out' })
        return
      }
      gsap.to(el, { ...slotVars(to), duration: DUR, ease: 'power2.inOut' })
    })
    prevOffsets.current = offsets
    // offsets는 current·dir에서 계산됨
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current, dir])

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
  const togglePlay = () => {
    if (playing) {
      stopAudio(current, false)
      setPlaying(false)
    } else {
      getAudio(current)?.play().catch(() => {})
      setPlaying(true)
    }
  }

  const goTo = (i, d) => {
    if (i === current) return
    stopAudio(current, true)
    setPlaying(false)
    // 점으로 고를 땐 가까운 쪽으로 (바로 왼쪽 앨범이면 왼쪽에서 들어옴)
    setDir(d ?? ((i - current + N) % N <= N / 2 ? 1 : -1))
    setCurrent(i)
  }
  const step = (d) => goTo((current + d + N) % N, d)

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
      style={{ '--c4-sky': album.sky, '--c4-dot': album.dot }}
    >
      <div className="scene-stage c4-stage">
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

        {ALBUMS.map((a, i) => {
          const o = offsets[i]
          const center = o === 0
          const on = center && playing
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
                onClick={() => (center ? togglePlay() : step(o))}
                aria-label={center ? `${a.title} ${on ? '일시정지' : '재생'}` : `${a.title}로 이동`}
                aria-pressed={center ? on : undefined}
              >
                <img src={images[`cover${a.id}`]} alt="" draggable="false" />
              </button>
            </div>
          )
        })}

        <nav className="c4-dots" aria-label="Chapter 4 앨범 선택">
          {ALBUMS.map((a, i) => (
            <button
              key={a.id}
              type="button"
              className={`c4-dot ${i === current ? 'is-active' : ''}`}
              style={{ left: u(DOTS[i].x), top: u(DOTS[i].y), width: u(DOTS[i].size), height: u(DOTS[i].size) }}
              onClick={() => goTo(i)}
              aria-label={a.title}
              aria-pressed={i === current}
            />
          ))}
        </nav>
      </div>
    </div>
  )
}
