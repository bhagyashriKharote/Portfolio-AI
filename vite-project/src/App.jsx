import { MotionConfig } from 'motion/react'
import SkipLink from './components/layout/SkipLink.jsx'
import Navbar from './components/layout/Navbar.jsx'
import Footer from './components/layout/Footer.jsx'
import { navItems } from './data/navigation.js'
import { getNavItems } from './lib/navigation.js'
import { sections } from './sections/sections.js'

const visibleNavItems = getNavItems(
  navItems,
  sections.map((s) => s.id),
)

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SkipLink />
      <Navbar items={visibleNavItems} />
      {/* Programmatic skip target only, so no focus ring around the whole page. */}
      <main id="main" tabIndex={-1} className="focus:outline-none">
        {sections.map(({ id, Component }) => (
          <Component key={id} />
        ))}
      </main>
      <Footer />
    </MotionConfig>
  )
}

export default App
