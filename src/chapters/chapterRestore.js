// 새로고침해도 보고 있던 챕터에서 다시 시작
// — 떠날 때(pagehide) 지금 챕터 번호를 sessionStorage에 남기고, 다시 열면 그 챕터 시작 위치로 이동
//   (Chapter 1이면 지금처럼 맨 위에서 인트로부터)

const KEY = 'wicked:chapter'

// 브라우저가 이전 스크롤 위치로 되돌리지 않도록 (위치는 직접 정함)
if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

export function readSavedChapter() {
  try {
    const n = Number(sessionStorage.getItem(KEY))
    return n >= 1 && n <= 5 ? n : 1
  } catch {
    return 1
  }
}

export function saveChapterOnLeave(getChapter) {
  const save = () => {
    try {
      sessionStorage.setItem(KEY, String(getChapter()))
    } catch {
      // 저장소를 쓸 수 없으면 맨 처음부터 시작
    }
  }
  window.addEventListener('pagehide', save)
  return () => window.removeEventListener('pagehide', save)
}

// Chapter 1·2 고정 구간 뒤 챕터(3~5): 화면 가운데를 넘어 올라온 마지막 챕터
export function chapterAfterTrack() {
  for (let id = 5; id >= 3; id--) {
    const el = document.getElementById(`chapter-${id}`)
    if (el && el.getBoundingClientRect().top <= window.innerHeight / 2) return id
  }
  return null
}

export function chapterTop(id) {
  const el = document.getElementById(`chapter-${id}`)
  return el ? el.getBoundingClientRect().top + window.scrollY : 0
}
