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

// Chapter 5 → 1로 돌아갈 때: 저장된 챕터를 지우고 맨 위로 (다시 그려지는 Chapter 1이 처음 상태에서 시작하도록)
export function restartFromChapter1() {
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // 저장소를 쓸 수 없으면 원래 맨 처음부터 시작
  }
  window.scrollTo(0, 0)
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

// Chapter 4·5는 한 고정 구간(.t45-track, Chapter4to5.jsx)에 겹쳐 있음
//   구간 시작 = Chapter 4, 구간 끝(전환이 끝나 Chapter 5가 재생되는 자리) = Chapter 5
const T45_CH5_AT = 0.6 // 전환이 이만큼 진행됐으면 Chapter 5로 저장
function t45Range() {
  const track = document.querySelector('.t45-track')
  if (!track) return null
  const start = track.getBoundingClientRect().top + window.scrollY
  return { start, end: start + track.offsetHeight - window.innerHeight }
}

// Chapter 1·2 고정 구간 뒤 챕터(3~5): 화면 가운데를 넘어 올라온 마지막 챕터
export function chapterAfterTrack() {
  const r = t45Range()
  if (r) {
    if (window.scrollY >= r.start + (r.end - r.start) * T45_CH5_AT) return 5
    if (r.start - window.scrollY <= window.innerHeight / 2) return 4
  }
  const el = document.getElementById('chapter-3')
  if (el && el.getBoundingClientRect().top <= window.innerHeight / 2) return 3
  return null
}

export function chapterTop(id) {
  const r = t45Range()
  if (r && id === 4) return r.start
  if (r && id === 5) return r.end
  const el = document.getElementById(`chapter-${id}`)
  return el ? el.getBoundingClientRect().top + window.scrollY : 0
}
