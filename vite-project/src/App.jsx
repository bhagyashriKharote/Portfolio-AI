import { MotionConfig } from 'motion/react'

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <main
        id="main"
        className="mx-auto grid min-h-svh max-w-page place-content-center px-5 sm:px-8 lg:px-10"
      >
        <h1 className="font-display text-h2 text-fg">Portfolio coming soon</h1>
      </main>
    </MotionConfig>
  )
}

export default App
