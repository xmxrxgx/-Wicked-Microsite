// PSD 원본 캔버스 크기
export const STAGE_W = 1920
export const STAGE_H = 980

// import.meta.glob 결과를 { 파일이름: url } 형태로 변환
export const toImageMap = (glob) =>
  Object.fromEntries(
    Object.entries(glob).map(([path, url]) => [path.split('/').pop().replace(/\.\w+$/, ''), url]),
  )
