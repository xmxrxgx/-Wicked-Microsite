import { useCallback, useEffect, useRef, useState } from 'react'
import Chapter1to2 from './chapters/Chapter1to2.jsx'
import Chapter3 from './chapters/Chapter3.jsx'
import Chapter4to5 from './chapters/Chapter4to5.jsx'
import Chapter1Scene from './components/chapter1/Chapter1Scene.jsx'
import { restartFromChapter1 } from './chapters/chapterRestore.js'

// 낮 장면이 밤 성 위로 서서히 나타나는 시간 (index.css .loop-day와 맞춤)
const DAY_MS = 1400
// 실제 Chapter 1로 바꾼 뒤 겹쳐 둔 낮 장면을 치우기까지 (새로 그려진 장면이 화면에 올라올 여유)
const SWAP_MS = 150

// 모든 챕터가 위에서 아래로 이어지는 원페이지 마이크로사이트
//   Chapter 5 끝에서 더 스크롤하면 성이 Chapter 1 성 크기까지 확대된 뒤(Chapter5Scene.jsx)
//   같은 자리에 Chapter 1 낮 장면(로고 없이)이 서서히 나타나 어두운 성이 그대로 밝아지며 Chapter 1이 됨
//   → 다 밝아지면 그 아래에서 실제 Chapter 1로 바꾸고(같은 그림이라 보이지 않음) 로고만 떠오름
export default function App() {
  const [round, setRound] = useState(0)
  const [day, setDay] = useState(false) // 낮 장면을 겹쳐 둠
  const [dayOn, setDayOn] = useState(false) // 낮 장면이 다 나타남
  const busy = useRef(false)
  const timers = useRef([])

  const loop = useCallback(() => {
    if (busy.current) return
    busy.current = true
    setDay(true)
    // 투명하게 먼저 그린 다음 프레임에 나타나기 시작 (그래야 서서히 밝아짐)
    requestAnimationFrame(() => requestAnimationFrame(() => setDayOn(true)))
    timers.current.push(
      setTimeout(() => {
        restartFromChapter1()
        // 챕터를 모두 새로 그려 처음 상태(인트로·등장 연출 전)로 되돌림 — Chapter 1은 로고만 떠오름
        setRound((r) => r + 1)
        timers.current.push(
          setTimeout(() => {
            setDay(false)
            setDayOn(false)
            busy.current = false
          }, SWAP_MS),
        )
      }, DAY_MS),
    )
  }, [])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  return (
    <>
      <main key={round}>
        {/* Chapter 1 → 2는 스크롤 고정 전환으로 묶여 있음 */}
        <Chapter1to2 replay={round > 0} />
        <Chapter3 />
        {/* Chapter 4 → 5도 스크롤 고정 전환 (앨범이 별이 됨) */}
        <Chapter4to5 onLoop={loop} />
      </main>
      {day && (
        <div className={`loop-day ${dayOn ? 'is-on' : ''}`} aria-hidden="true">
          <Chapter1Scene replay hideLogo />
        </div>
      )}
    </>
  )
}
