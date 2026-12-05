import { useCallback, useEffect, useRef, useState } from 'react'
import Chapter1to2 from './chapters/Chapter1to2.jsx'
import Chapter3 from './chapters/Chapter3.jsx'
import Chapter4to5 from './chapters/Chapter4to5.jsx'
import { restartFromChapter1 } from './chapters/chapterRestore.js'

// 화면이 어두워지는 시간 (index.css .loop-veil과 맞춤)
const VEIL_MS = 900

// 모든 챕터가 위에서 아래로 이어지는 원페이지 마이크로사이트
//   Chapter 5 끝에서 더 스크롤하면 화면이 어두워졌다가 Chapter 1로 돌아감
//   (성까지 완성된 장면에서 로고만 떠오름)
export default function App() {
  const [round, setRound] = useState(0)
  const [veil, setVeil] = useState(false)
  const busy = useRef(false)
  const timer = useRef(0)

  const loop = useCallback(() => {
    if (busy.current) return
    busy.current = true
    setVeil(true)
    timer.current = setTimeout(() => {
      restartFromChapter1()
      // 챕터를 모두 새로 그려 처음 상태(인트로·등장 연출 전)로 되돌림
      setRound((r) => r + 1)
      requestAnimationFrame(() => {
        setVeil(false)
        busy.current = false
      })
    }, VEIL_MS)
  }, [])

  useEffect(() => () => clearTimeout(timer.current), [])

  return (
    <>
      <main key={round}>
        {/* Chapter 1 → 2는 스크롤 고정 전환으로 묶여 있음 */}
        <Chapter1to2 replay={round > 0} />
        <Chapter3 />
        {/* Chapter 4 → 5도 스크롤 고정 전환 (앨범이 별이 됨) */}
        <Chapter4to5 onLoop={loop} />
      </main>
      <div className={`loop-veil ${veil ? 'is-on' : ''}`} aria-hidden="true" />
    </>
  )
}
