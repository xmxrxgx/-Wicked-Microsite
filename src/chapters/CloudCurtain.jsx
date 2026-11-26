// 장면 전환용 구름 커튼: 단색 면 + 안쪽 가장자리에 몽글몽글한 구름 테두리
// side: 'left' | 'right' — right는 좌우 반전

// 세로로 이어지는 구름 덩어리 (viewBox 0 0 260 1200 기준)
const PUFFS = [
  [70, -20, 110], [120, 110, 95], [80, 220, 120], [135, 340, 90], [90, 450, 125],
  [140, 575, 100], [75, 690, 115], [130, 810, 95], [85, 920, 125], [140, 1045, 100],
  [80, 1160, 120],
]

export default function CloudCurtain({ side, body, rim, grain }) {
  return (
    <div className={`t12-curtain ${side}`} aria-hidden="true" style={{ '--body': body }}>
      <div className="t12-curtain-fill" />
      <svg className="t12-curtain-edge" viewBox="0 0 260 1200" preserveAspectRatio="xMinYMid slice">
        {/* 밝은 테두리 → 몸통 순서로 겹쳐 그림 */}
        <g fill={rim}>
          {PUFFS.map(([cx, cy, r]) => (
            <circle key={cy} cx={cx + 10} cy={cy - 14} r={r} />
          ))}
        </g>
        <g fill={body}>
          <rect x="-1" y="-200" width="80" height="1600" />
          {PUFFS.map(([cx, cy, r]) => (
            <circle key={cy} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      </svg>
      {grain && <div className="t12-curtain-grain" style={{ backgroundImage: `url(${grain})` }} />}
    </div>
  )
}
