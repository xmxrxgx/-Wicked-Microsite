// 챕터 메타데이터 — 제목/부제는 기획에 맞게 수정하세요.
export const chapters = [
  { id: 1, label: 'Chapter 01', title: 'The Land of Oz', subtitle: '오즈의 세계로' },
  { id: 2, label: 'Chapter 02', title: 'Shiz University', subtitle: '운명적인 만남' },
  { id: 3, label: 'Chapter 03', title: 'Elphaba & Glinda', subtitle: '두 마녀의 이야기' },
  { id: 4, label: 'Chapter 04', title: 'The Emerald City', subtitle: '에메랄드 시티의 비밀' },
  { id: 5, label: 'Chapter 05', title: 'Defying Gravity', subtitle: '중력을 거슬러' },
]

export const getChapter = (id) => chapters.find((c) => c.id === id)
