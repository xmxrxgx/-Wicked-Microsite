import PaperImg from './PaperImg.jsx'
import { STAGE_W, STAGE_H } from './sceneUtils.js'

// Scene 레이어로 넣는 종이 질감: 배열에서 이 자리 아래에 있는 배경에만 입혀짐
export const paperLayer = { name: 'paper', x: 0, y: 0, w: STAGE_W, h: STAGE_H, blend: 'overlay', content: <PaperImg /> }

// 땅처럼 일부만 덮는 배경용: 그 이미지 모양대로만 입힘 (질감 위치는 전체 화면과 이어짐)
export const paperLayerOn = ({ name, x, y, w, h }, src) => ({
  name: `paper-${name}`,
  x,
  y,
  w,
  h,
  blend: 'overlay',
  style: { overflow: 'hidden', maskImage: `url("${src}")`, maskSize: '100% 100%' },
  content: (
    <PaperImg
      style={{
        position: 'absolute',
        left: `${(-x / w) * 100}%`,
        top: `${(-y / h) * 100}%`,
        width: `${(STAGE_W / w) * 100}%`,
        height: `${(STAGE_H / h) * 100}%`,
        maxWidth: 'none',
      }}
    />
  ),
})

// 레이어 배열에서 name 바로 위에 끼워 넣기
export const insertAfter = (layers, name, layer) => layers.flatMap((l) => (l.name === name ? [l, layer] : [l]))
