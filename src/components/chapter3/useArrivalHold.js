import { useEffect } from 'react'

// Chapter 3에 도착하면 한 번 멈춤
//   빠르게 스크롤해도 Chapter 3가 다 불러와지기 전에 Chapter 4로 지나가 버리지 않도록,
//   장면 맨 위가 화면 맨 위에 닿는 순간 그 자리에 부드럽게 맞춰 세우고 잠깐 아래로 가는 입력만 막음
//
// 멈춤이 풀리는 조건 (모두 만족해야 함)
//   ① 최소 HOLD_MIN_MS가 지남
//   ② Chapter 3 이미지가 모두 불러와짐 (최대 HOLD_MAX_MS까지만 기다림)
//   ③ 휠 입력이 QUIET_MS 동안 멎음 — 트랙패드 관성 스크롤이 그대로 다음 챕터로 이어지지 않게
// 위로 스크롤하면 바로 풀림. Chapter 2 쪽으로 충분히 되돌아가면(REARM_AT) 다음 도착 때 다시 멈춤
const HOLD_MIN_MS = 800
const HOLD_MAX_MS = 3000
const QUIET_MS = 220
const REARM_AT = 0.3 // 장면 맨 위가 화면 높이의 이만큼 아래로 내려가면 다시 준비

const DOWN_KEYS = new Set([' ', 'Spacebar', 'PageDown', 'ArrowDown', 'End'])

function imagesReady(root) {
  const imgs = [...root.querySelectorAll('img')]
  return Promise.all(imgs.map((img) => (img.complete ? null : img.decode().catch(() => null))))
}

export default function useArrivalHold(rootRef) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = rootRef.current
    if (!root) return

    let armed = root.getBoundingClientRect().top > 0
    let holding = false
    let target = 0
    let minDone = false
    let loaded = false
    let lastWheel = 0
    let timers = []
    let quietTimer = 0

    const sceneTop = () => root.getBoundingClientRect().top

    const release = () => {
      if (!holding) return
      holding = false
      timers.forEach(clearTimeout)
      clearTimeout(quietTimer)
      timers = []
    }
    // 휠이 멎은 뒤에 풀기 (관성 스크롤 흡수)
    const tryRelease = () => {
      if (!holding || !minDone || !loaded) return
      const wait = QUIET_MS - (performance.now() - lastWheel)
      clearTimeout(quietTimer)
      if (wait > 0) quietTimer = setTimeout(tryRelease, wait)
      else release()
    }

    const hold = () => {
      armed = false
      holding = true
      minDone = false
      loaded = false
      const top = sceneTop()
      target = window.scrollY + top
      // 위에서 다가오는 중이면 부드럽게 맞춰 세우고, 이미 지나쳤으면 바로 되돌림
      window.scrollTo({ top: target, behavior: top > 0 ? 'smooth' : 'instant' })
      timers.push(
        setTimeout(() => {
          minDone = true
          tryRelease()
        }, HOLD_MIN_MS),
        setTimeout(() => {
          loaded = true
          tryRelease()
        }, HOLD_MAX_MS),
      )
      imagesReady(root).then(() => {
        loaded = true
        tryRelease()
      })
    }

    const onWheel = (e) => {
      if (e.ctrlKey) return // 확대/축소 제스처
      if (holding) {
        if (e.deltaY < 0) return release() // 위로는 바로 풀어 줌
        lastWheel = performance.now()
        e.preventDefault()
        tryRelease()
        return
      }
      // 이번 휠로 장면 맨 위를 지나칠 것 같으면 미리 멈춤
      const top = sceneTop()
      if (armed && e.deltaY > 0 && top > 0 && top - e.deltaY <= 0) {
        e.preventDefault()
        lastWheel = performance.now()
        hold()
      }
    }

    let touchY = 0
    const onTouchStart = (e) => {
      touchY = e.touches[0]?.clientY ?? 0
    }
    const onTouchMove = (e) => {
      if (!holding) return
      const y = e.touches[0]?.clientY ?? touchY
      if (y > touchY) return release() // 손가락을 아래로 = 위로 스크롤
      e.preventDefault()
    }

    const onKey = (e) => {
      if (!holding) return
      if (DOWN_KEYS.has(e.key) && !e.shiftKey) e.preventDefault()
      else if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'Home') release()
    }

    // 스크롤바 드래그·키보드 등 휠이 아닌 방법으로 지나친 경우: 장면 맨 위로 되돌려 멈춤
    const onScroll = () => {
      const top = sceneTop()
      if (holding) {
        if (window.scrollY > target + 2) window.scrollTo({ top: target, behavior: 'instant' })
        return
      }
      if (armed && top < 0 && top > -window.innerHeight) hold()
      else if (!armed && top > window.innerHeight * REARM_AT) armed = true
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: false })
    window.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      release()
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchmove', onTouchMove)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onScroll)
    }
  }, [rootRef])
}
