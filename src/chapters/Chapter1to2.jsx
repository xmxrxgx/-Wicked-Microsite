import { useLayoutEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Chapter1Scene from '../components/chapter1/Chapter1Scene.jsx'
import Chapter2Scene from '../components/chapter2/Chapter2Scene.jsx'
import grain from '../assets/chapter2/grain.webp'
import CloudCurtain from './CloudCurtain.jsx'
import './Chapter1to2.css'

gsap.registerPlugin(ScrollTrigger)

// 커튼이 화면 밖으로 완전히 빠지는 거리 (커튼 너비 대비 %, 구름 테두리 포함)
const OFF = 135

// Chapter 1 → 2: 화면을 고정한 채 스크롤에 맞춰
// ① 성문 쪽으로 확대 → ② 초록/분홍 구름이 양옆에서 닫힘 + 성문 빛 →
// ③ 구름이 갈라지며 Chapter 2 등장
export default function Chapter1to2() {
  const root = useRef(null)

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const ctx = gsap.context(() => {
      gsap.set('.chapter2-scene', { autoAlpha: 0 })
      // 커튼 대기 위치: 구름 테두리까지 화면 밖으로
      gsap.set('.t12-curtain.left', { xPercent: -OFF })
      gsap.set('.t12-curtain.right', { xPercent: OFF })

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: root.current,
          start: 'top top',
          end: '+=300%', // 전환에 쓰이는 스크롤 길이 (화면 높이의 3배)
          scrub: 1,
          pin: true,
          anticipatePin: 1,
        },
      })

      // ① 성문(1920×980 기준 x 965, y 700)을 향해 확대
      tl.to('.chapter1-scene .scene-stage', { scale: 3.2, ease: 'power2.in', duration: 4 }, 0)

      // ② 구름 커튼 닫힘 + 성문 빛
      tl.fromTo('.t12-flash', { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1.3, duration: 1.4 }, 2.2)
        .to('.t12-curtain.left', { xPercent: 0, ease: 'power2.inOut', duration: 1.6 }, 2)
        .to('.t12-curtain.right', { xPercent: 0, ease: 'power2.inOut', duration: 1.6 }, 2)

      // 장면 교체 (빛과 구름에 가려진 순간)
      tl.set('.chapter1-scene', { autoAlpha: 0 }, 3.8)
        .set('.chapter2-scene', { autoAlpha: 1 }, 3.8)
        .set('.t12-flash', { opacity: 0 }, 3.8)

      // ③ 구름이 갈라지며 Chapter 2 등장
      tl.to('.t12-curtain.left', { xPercent: -OFF, ease: 'power2.inOut', duration: 2.2 }, 3.8)
        .to('.t12-curtain.right', { xPercent: OFF, ease: 'power2.inOut', duration: 2.2 }, 3.8)
        .from('.chapter2-scene .scene-stage', { scale: 1.2, ease: 'power2.out', duration: 3 }, 3.8)
        .from('.chapter2-scene .layer-elphaba', { xPercent: -15, autoAlpha: 0, ease: 'power2.out', duration: 1.8 }, 5.3)
        .from('.chapter2-scene .layer-glinda', { xPercent: 15, autoAlpha: 0, ease: 'power2.out', duration: 1.8 }, 5.3)
        .from('.chapter2-scene .layer-logo', { yPercent: 12, autoAlpha: 0, ease: 'power2.out', duration: 1.5 }, 6.3)
    }, root)

    return () => ctx.revert()
  }, [])

  return (
    <div ref={root} className="t12">
      <section id="chapter-1" className="t12-scene t12-ch1">
        <Chapter1Scene />
      </section>
      <section id="chapter-2" className="t12-scene t12-ch2">
        <Chapter2Scene />
      </section>

      <div className="t12-flash" aria-hidden="true" />
      {/* 색상은 Chapter 2 초록/분홍 구름에서 추출 */}
      <CloudCurtain side="left" body="#22a862" rim="#a6e35a" grain={grain} />
      <CloudCurtain side="right" body="#fa8b9b" rim="#ffc6a8" grain={grain} />
    </div>
  )
}
