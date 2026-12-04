import paper from '../assets/paper.webp'

// 배경 종이 질감 (chapter 04.psd '빈티지 올리브 그린 종이 질감', 오버레이 10%) — 모든 챕터 배경에 같은 세기로
//   세기는 Scene.css의 --paper 하나로 조절 (바꾸면 Chapter 1의 flat.webp도 다시 뽑아야 함)
//   기본은 무채색(결·명암만) → 배경색이 올리브로 물들지 않음 / tint: PSD 원본 색 그대로 (Chapter 4 앨범1)
export default function PaperImg({ tint = false, style }) {
  return <img className={`paper-img ${tint ? 'is-tint' : ''}`} src={paper} alt="" style={style} draggable="false" />
}
