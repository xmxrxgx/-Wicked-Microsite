import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Chapter1Scene from '../components/chapter1/Chapter1Scene.jsx'
import { INTRO_DURATION, REPLAY_DURATION } from '../components/chapter1/layers.js'
import Chapter2Scene from '../components/chapter2/Chapter2Scene.jsx'
import CloudCurtain from './CloudCurtain.jsx'
import { chapterAfterTrack, chapterTop, readSavedChapter, saveChapterOnLeave } from './chapterRestore.js'
import './Chapter1to2.css'

gsap.registerPlugin(ScrollTrigger)

// 커튼이 화면 밖으로 완전히 빠지는 거리 (커튼 너비 대비 %, 구름 테두리 포함)
const OFF = 135
// 타임라인 시점: Chapter 1 → 2 장면 교체 / Chapter 2 완성(로고 등장 끝)
const SWAP_AT = 3.6
const CH2_AT = 6.9

// Chapter 1 → 2: 화면을 고정한 채 스크롤에 맞춰
// ① 성문 쪽으로 확대 → ② 초록/분홍 구름이 양옆에서 닫힘 + 성문 빛 →
// ③ 구름이 갈라지며 Chapter 2 등장
// replay: Chapter 5에서 되돌아온 경우 — Chapter 1은 로고만 떠오름
export default function Chapter1to2({ replay = false }) {
  const root = useRef(null)
  const unlockRef = useRef(null)
  // 새로고침 전에 보던 챕터 (2 이상이면 Chapter 1 인트로 없이 그 챕터에서 시작)
  const [restoreTo] = useState(readSavedChapter)
  const [introDone, setIntroDone] = useState(restoreTo >= 2)

  // 인트로(로고 등장)가 끝날 때까지 스크롤 잠금
  useEffect(() => {
    if (restoreTo >= 2) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    // Chapter 1에서 새로고침하면 맨 위에서 인트로부터 다시 시작
    window.scrollTo(0, 0)

    // 레이아웃(스크롤바)은 그대로 두고 스크롤 입력만 막음
    const SCROLL_KEYS = new Set([' ', 'Spacebar', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'])
    const block = (e) => e.preventDefault()
    const blockKeys = (e) => SCROLL_KEYS.has(e.key) && e.preventDefault()
    const stayTop = () => window.scrollY !== 0 && window.scrollTo(0, 0) // 스크롤바 드래그 등
    window.addEventListener('wheel', block, { passive: false })
    window.addEventListener('touchmove', block, { passive: false })
    window.addEventListener('keydown', blockKeys)
    window.addEventListener('scroll', stayTop)

    const removeBlockers = () => {
      window.removeEventListener('wheel', block)
      window.removeEventListener('touchmove', block)
      window.removeEventListener('keydown', blockKeys)
      window.removeEventListener('scroll', stayTop)
    }
    const unlock = () => {
      removeBlockers()
      setIntroDone(true)
    }
    unlockRef.current = unlock
    // 로고 애니메이션 종료 이벤트가 오지 않는 경우(탭 비활성 등) 대비
    const fallback = setTimeout(unlock, ((replay ? REPLAY_DURATION : INTRO_DURATION) + 0.5) * 1000)

    return () => {
      clearTimeout(fallback)
      removeBlockers()
    }
  }, [restoreTo, replay])

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let unsave = null
    const ctx = gsap.context(() => {
      gsap.set('.chapter2-scene', { autoAlpha: 0 })
      // 커튼 대기 위치: 구름 테두리까지 화면 밖으로
      gsap.set('.t12-curtain.left', { xPercent: -OFF })
      gsap.set('.t12-curtain.right', { xPercent: OFF })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        // 고정은 CSS sticky로 처리 (GSAP pin은 장면을 DOM에서 옮겨 CSS 인트로 애니메이션을 재시작시킴)
        // 전환에 쓰이는 스크롤 길이는 Chapter1to2.css의 .t12-track 높이로 조정
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: 'bottom bottom',
          scrub: 1,
        },
      })

      // ① 성문(1920×980 기준 x 965, y 700)을 향해 확대
      // (원본 해상도 한계로 2.6배 이상은 흐려짐)
      tl.to('.chapter1-scene .scene-stage', { scale: 2.6, ease: 'power2.in', duration: 3.6 }, 0)

      // ② 구름 커튼 닫힘 + 성문 빛
      tl.fromTo('.t12-flash', { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1.3, duration: 1.4 }, 2.2)
        .to('.t12-curtain.left', { xPercent: 0, ease: 'power1.in', duration: 1.6 }, 2)
        .to('.t12-curtain.right', { xPercent: 0, ease: 'power1.in', duration: 1.6 }, 2)

      // 장면 교체 (빛과 구름에 가려진 순간)
      tl.set('.chapter1-scene', { autoAlpha: 0 }, 3.6)
        .set('.chapter2-scene', { autoAlpha: 1 }, 3.6)
        .set('.t12-flash', { opacity: 0 }, 3.6)

      // ③ 구름이 갈라지며 Chapter 2 등장
      // 커튼은 닫히자마자 바로 열림 (닫힌 채 멈춰 보이는 구간 없이)
      tl.to('.t12-curtain.left', { xPercent: -OFF, ease: 'power1.out', duration: 2.2 }, 3.65)
        .to('.t12-curtain.right', { xPercent: OFF, ease: 'power1.out', duration: 2.2 }, 3.65)
        .from('.chapter2-scene .scene-stage', { scale: 1.2, ease: 'power2.out', duration: 3 }, 3.6)
        // 인물: 투명도/이동 없이 살짝 크게 → 제자리 (인물 뒤에 가려진 배경 경계가 드러나지 않도록)
        .from('.chapter2-scene :is(.layer-elphaba, .layer-glinda)', { scale: 1.08, ease: 'power2.out', duration: 2.4 }, 4.2)
        .from('.chapter2-scene .layer-logo', { yPercent: 12, autoAlpha: 0, ease: 'power2.out', duration: 1.5 }, 5.4)

      // ④ Chapter 2를 다 본 뒤 더 스크롤하면 Chapter 3 장식물 윗부분이 아래에서 살짝 올라옴 (chapter 02-03.psd)
      //    장식물 높이 980 중 60px만큼(6.122%) 화면 밖 → 제자리. 이후 고정이 풀리며 Chapter 3로 이어짐
      tl.fromTo('.chapter2-scene .c2-next-deco', { yPercent: (60 / 980) * 100 }, { yPercent: 0, ease: 'power1.out', duration: 0.9 }, 7)

      const st = tl.scrollTrigger
      const progressAt = (t) => t / tl.duration()

      // 새로고침 대비: 지금 보고 있는 챕터
      //   고정 구간 안에서는 장면 교체 전 = Chapter 1, 후 = Chapter 2 / 그 아래는 화면 가운데를 넘은 챕터
      unsave = saveChapterOnLeave(() => {
        if (window.scrollY < st.end) return st.progress < progressAt(SWAP_AT) ? 1 : 2
        return chapterAfterTrack() ?? 2
      })

      // 새로고침 전 챕터의 시작 위치로 바로 이동 (전환 애니메이션을 다시 보여 주지 않도록 타임라인도 그 자리로)
      //   ScrollTrigger는 페이지 로드 뒤에야 start/end를 계산하므로, 고정 구간 위치는 DOM에서 직접 구함
      if (restoreTo >= 2) {
        const start = root.current.getBoundingClientRect().top + window.scrollY
        const end = start + root.current.offsetHeight - window.innerHeight
        const y = restoreTo === 2 ? start + (end - start) * progressAt(CH2_AT) : chapterTop(restoreTo)
        window.scrollTo(0, y)
        tl.progress(Math.min(1, Math.max(0, (y - start) / (end - start))))
      }
    }, root)

    return () => {
      unsave?.()
      ctx.revert()
    }
  }, [restoreTo])

  return (
    <div ref={root} className="t12-track">
      <div className="t12">
        <section id="chapter-1" className="t12-scene t12-ch1">
          <Chapter1Scene onIntroEnd={() => unlockRef.current?.()} flat={introDone} replay={replay} />
        </section>
        <section id="chapter-2" className="t12-scene t12-ch2">
          <Chapter2Scene />
        </section>

        <div className="t12-flash" aria-hidden="true" />
        {/* 색상은 Chapter 2 초록/분홍 구름에서 추출 */}
        <CloudCurtain side="left" body="#22a862" rim="#a6e35a" />
        <CloudCurtain side="right" body="#fa8b9b" rim="#ffc6a8" />
      </div>
    </div>
  )
}
