import { motion, useReducedMotion } from 'motion/react'
import { floatLoop } from '../../lib/motion.js'

// "Launchpad canvas": a static dot grid, two soft brand-colour fields and,
// on desktop, three outline tiles (a nod to Fiori Launchpad tiles).
const fieldA = { animate: { x: [0, 40], y: [0, -30], scale: [1, 1.08] }, transition: floatLoop(16) }
const fieldB = { animate: { x: [0, -30], y: [0, 24] }, transition: floatLoop(19, 1) }

const tiles = [
  {
    className: 'top-[18%] right-[38%] size-18 border-primary-500/25',
    animate: { y: [0, -12], rotate: [0, 4] },
    transition: floatLoop(10),
  },
  {
    className: 'bottom-[20%] right-[6%] size-14 border-accent-500/30',
    animate: { y: [0, -12], rotate: [0, -3] },
    transition: floatLoop(13, 0.5),
  },
  {
    className: 'top-[62%] right-[44%] size-10 border-primary-500/20',
    animate: { y: [0, -12], rotate: [0, 4] },
    transition: floatLoop(9, 1),
  },
]

function HeroBackground() {
  const reduce = useReducedMotion() ?? false
  const loop = (props) => (reduce ? {} : props)

  return (
    <div
      data-testid="hero-background"
      data-animated={String(!reduce)}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="absolute inset-0 bg-[radial-gradient(var(--color-primary-500)_1px,transparent_1px)] bg-size-[24px_24px] opacity-[0.14] [mask-image:radial-gradient(ellipse_at_70%_40%,black,transparent_70%)] dark:opacity-[0.10]" />

      <motion.div
        className="absolute -top-[10%] -right-[8%] size-70 rounded-full bg-primary-400 opacity-[0.22] blur-3xl sm:size-90 md:size-110 lg:size-140 dark:opacity-[0.18]"
        {...loop(fieldA)}
      />
      <motion.div
        className="absolute -bottom-[12%] left-[30%] size-60 rounded-full bg-accent-400 opacity-[0.18] blur-3xl sm:size-75 md:size-90 lg:size-110 dark:opacity-[0.14]"
        {...loop(fieldB)}
      />

      {tiles.map((tile, i) => (
        <motion.div
          key={i}
          className={`absolute hidden rounded-2xl border lg:block ${tile.className}`}
          {...loop({ animate: tile.animate, transition: tile.transition })}
        />
      ))}
    </div>
  )
}

export default HeroBackground
