import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Chapter4Scene from '../components/chapter4/Chapter4Scene.jsx'
import { ALBUMS, SLOTS } from '../components/chapter4/albums.js'
import Chapter5Scene from '../components/chapter5/Chapter5Scene.jsx'
import { STARS, layers as c5Layers } from '../components/chapter5/layers.js'
import { STAGE_W, toImageMap } from '../components/sceneUtils.js'
import { chapterTop, readSavedChapter } from './chapterRestore.js'
import './Chapter4to5.css'

gsap.registerPlugin(ScrollTrigger)

const c4 = toImageMap(import.meta.glob('../assets/chapter4/cover*.webp', { eager: true, import: 'default' }))
const c5 = toImageMap(import.meta.glob('../assets/chapter5/star_*.webp', { eager: true, import: 'default' }))

const N = ALBUMS.length
const GROUND_H = c5Layers.find((l) => l.name === 'ground').h
const u = (px) => `${(px / STAGE_W) * 100}cqw`

// 타임라인 (전체 10 = 고정 구간 스크롤 전체)
//   진행도 LEAVE(하늘이 어두워지기 시작) 넘으면 Chapter 4 노래 끄기 / LAND 넘으면 별 반짝임 / PLAY 넘으면 Chapter 5 등장 연출
const LEAVE = 0.1
const LAND = 0.82
const PLAY = 0.95
const REWIND = 0.9

// 날아가는 앨범: 출발 자리(SLOTS) → 별 자리(STARS)
//   변형 기준점 왼쪽 위 — 자기 크기 대비 이동(%) + 축소
const flight = (star) => {
  const s = SLOTS[star.from]
  return {
    xPercent: ((star.x - s.x) / s.size) * 100,
    yPercent: ((star.y - s.y) / s.size) * 100,
    scale: star.w / s.size,
  }
}
// 출발 자리별로 조금씩 늦게 출발 (가운데 → 왼쪽 → 오른쪽 → 화면 밖)
const STAGGER = { 0: 0, [-1]: 0.2, 1: 0.35, 2: 0.5 }
const TILT = { 0: -12, [-1]: -24, 1: 18, 2: 28 }

// Chapter 4 → 5: 화면을 고정한 채 스크롤에 맞춰
// ① 노래가 꺼지고 하단 화살표가 사라짐 → ② 하늘이 밤으로 어두워지고 언덕이 내려가 Chapter 5의 땅이 됨
// ③ 앨범 4장이 작아지며 날아올라 Chapter 5의 별 4개가 됨 → ④ 길이 펼쳐지며 Chapter 5 등장 연출
// 어느 앨범을 보고 있든 그 자리에서 시작 (화면 위치 기준으로 별 자리가 정해짐)
export default function Chapter4to5({ onLoop }) {
  const root = useRef(null)
  const [current, setCurrent] = useState(0)
  const [leaving, setLeaving] = useState(false)
  const [landed, setLanded] = useState(false)
  const [phase, setPhase] = useState('idle')
  const onCurrentChange = useCallback((i) => setCurrent(i), [])
  // 전환이 막 시작된 자리에서 앨범을 누르면 Chapter 4 자리로 되돌아감
  const returnToChapter4 = useCallback(() => window.scrollTo({ top: chapterTop(4), behavior: 'smooth' }), [])

  // 자리별로 날아갈 앨범 (지금 가운데 앨범 기준)
  const albumAt = (from) => ALBUMS[(current + (from === 2 ? 2 : from) + N) % N]

  // 스크롤로만 움직이는 전환이라 '움직임 줄이기' 설정에서도 그대로 둠 (Chapter 5가 Chapter 4를 덮지 않도록)
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set('.t45-flyer', { autoAlpha: 0, transformOrigin: '0 0' })
      gsap.set('.chapter5-scene :is(.layer-bg, .layer-ground, .layer-paper, .layer-paper-ground)', { autoAlpha: 0 })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
          onUpdate: ({ progress: p }) => {
            setLeaving(p > LEAVE)
            setLanded(p > LAND)
            setPhase((ph) => (p >= PLAY ? 'on' : ph === 'on' && p < REWIND ? 'off' : ph))
          },
        },
      })

      // ① 하단 화살표 사라짐
      tl.to('.chapter4-scene .c4-nav', { autoAlpha: 0, duration: 0.8 }, 0)

      // ② 밤하늘 + 언덕이 내려가 Chapter 5 땅이 됨 (언덕 위 y≈651 → 땅 위 y≈743, 92px)
      tl.to('.chapter5-scene :is(.layer-bg, .layer-paper)', { autoAlpha: 1, duration: 4, ease: 'power1.inOut' }, 1)
        .to('.chapter4-scene .c4-bg', { yPercent: (92 / 980) * 100, duration: 4.5, ease: 'power1.inOut' }, 1)
        .fromTo(
          '.chapter5-scene :is(.layer-ground, .layer-paper-ground)',
          { autoAlpha: 0, yPercent: -(92 / GROUND_H) * 100 },
          { autoAlpha: 1, yPercent: 0, duration: 4, ease: 'power1.inOut' },
          1.5,
        )

      // ③ 앨범 → 날아가는 복사본으로 교체 (같은 자리·같은 크기라 바뀌는 순간이 보이지 않음)
      tl.set('.chapter4-scene .c4-album', { autoAlpha: 0 }, 2)
        .set('.t45-flyer', { autoAlpha: 1 }, 2)

      STARS.forEach((star) => {
        const el = `.t45-flyer[data-from="${star.from}"]`
        const t0 = 2 + STAGGER[star.from]
        const dur = 5
        const to = flight(star)
        // 위로 먼저 솟고(y) 옆으로는 나중에(x) → 곡선을 그리며 날아감
        tl.to(el, { yPercent: to.yPercent, duration: dur, ease: 'sine.out' }, t0)
          .to(el, { xPercent: to.xPercent, duration: dur, ease: 'sine.in' }, t0)
          .to(el, { scale: to.scale, duration: dur, ease: 'power3.out' }, t0)
          .to(el, { rotation: TILT[star.from], duration: dur * 0.6, ease: 'sine.inOut' }, t0)
          .to(el, { rotation: 0, duration: dur * 0.4, ease: 'sine.inOut' }, t0 + dur * 0.6)
          // 커버는 흐려지고 별빛 → 별
          .to(`${el} .t45-cover`, { autoAlpha: 0, duration: 2, ease: 'power1.in' }, t0 + 1.5)
          .fromTo(`${el} .t45-glow`, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.5 }, t0 + 2.5)
          .fromTo(`${el} .t45-star`, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.3 }, t0 + 3.5)
          // 별 자리에 박히는 순간 반짝 → 별빛은 사라지고 PSD처럼 작은 별만 남음
          .fromTo(`${el} .t45-glow`, { scale: 1.8 }, { scale: 0.6, autoAlpha: 0, duration: 1.5, ease: 'power2.out' }, t0 + dur)
          .fromTo(`${el} .t45-star`, { scale: 1.6 }, { scale: 1, duration: 1, ease: 'back.out(3)' }, t0 + dur)
      })

      // ④ 나머지 구간은 완성된 밤하늘을 잠시 보여 줌 → 끝나면 Chapter 5 등장 연출 (PLAY)
      tl.to({}, { duration: 10 - tl.duration() })

      // 새로고침으로 Chapter 4·5에서 다시 시작한 경우: 전환 애니메이션 없이 그 자리 상태로
      //   (스크롤 위치는 Chapter1to2.jsx가 이미 옮겨 둠)
      if (readSavedChapter() >= 4) {
        const start = root.current.getBoundingClientRect().top + window.scrollY
        const end = start + root.current.offsetHeight - window.innerHeight
        const p = Math.min(1, Math.max(0, (window.scrollY - start) / (end - start)))
        tl.progress(p)
        setLeaving(p > LEAVE)
        setLanded(p > LAND)
        setPhase(p >= PLAY ? 'on' : 'idle')
      }
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <div ref={root} className="t45-track">
      <div className="t45">
        <section id="chapter-4" className="t45-scene t45-ch4">
          <Chapter4Scene leaving={leaving} onCurrentChange={onCurrentChange} onReturn={returnToChapter4} />
        </section>
        <section id="chapter-5" className="t45-scene t45-ch5">
          <Chapter5Scene phase={phase} onLoop={onLoop} />
        </section>

        {/* 날아가는 앨범 → 별 (Chapter 4·5와 같은 1920×980 스테이지 좌표) */}
        <div className={`t45-scene t45-sky ${landed ? 'is-landed' : ''}`} aria-hidden="true">
          <div className="scene">
            <div className="scene-stage">
              {STARS.map((star) => {
                const s = SLOTS[star.from]
                const a = albumAt(star.from)
                return (
                  <div
                    key={star.name}
                    className="t45-flyer"
                    data-from={star.from}
                    style={{ left: u(s.x), top: u(s.y), width: u(s.size), height: u(s.size) }}
                  >
                    <span className="t45-glow" />
                    <img className="t45-cover" src={c4[`cover${a.id}`]} alt="" draggable="false" />
                    <span className="t45-star" style={{ height: `${(star.h / star.w) * 100}%` }}>
                      <img src={c5[star.name]} alt="" draggable="false" />
                    </span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
