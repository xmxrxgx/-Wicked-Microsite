import { getChapter } from '../data/chapters.js'

// 한 페이지에 이어지는 챕터 하나의 틀
// hero를 넘기면 기본 타이틀 대신 해당 챕터 전용 장면을 사용
export default function ChapterSection({ id, hero, children }) {
  const chapter = getChapter(id)

  return (
    <section id={`chapter-${id}`} className={`chapter chapter-${id}`}>
      {hero ?? (
        <div className="chapter-hero">
          <p className="chapter-label">{chapter.label}</p>
          <h2 className="chapter-title">{chapter.title}</h2>
          <p className="chapter-subtitle">{chapter.subtitle}</p>
        </div>
      )}
      {children}
    </section>
  )
}
