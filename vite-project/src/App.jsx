import { MotionConfig } from 'motion/react'
import Hero from './sections/Hero.jsx'

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <main id="main">
        <Hero />
      </main>
    </MotionConfig>
  )
}

export default App
