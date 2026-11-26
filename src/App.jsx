import Footer from './components/Footer.jsx'
import Chapter1 from './chapters/Chapter1.jsx'
import Chapter2 from './chapters/Chapter2.jsx'
import Chapter3 from './chapters/Chapter3.jsx'
import Chapter4 from './chapters/Chapter4.jsx'
import Chapter5 from './chapters/Chapter5.jsx'

// 모든 챕터가 위에서 아래로 이어지는 원페이지 마이크로사이트
export default function App() {
  return (
    <>
      <main>
        <Chapter1 />
        <Chapter2 />
        <Chapter3 />
        <Chapter4 />
        <Chapter5 />
      </main>
      <Footer />
    </>
  )
}
