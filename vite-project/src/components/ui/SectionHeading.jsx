import { motion } from 'motion/react'
import { fadeUp } from '../../lib/motion.js'

/**
 * Section heading: optional eyebrow, the section's <h2> and an optional intro.
 * The root is a plain div, so each part joins the stagger of the nearest animating
 * motion ancestor. Without one, the parts render statically.
 */
function SectionHeading({ id, title, eyebrow, intro, align = 'left', className = '' }) {
  const a = align === 'center' ? 'center' : 'left'
  const centered = a === 'center'

  return (
    <div data-align={a} className={`${centered ? 'mx-auto text-center' : 'text-left'} ${className}`.trim()}>
      {eyebrow && (
        <motion.p variants={fadeUp} className="font-display text-sm font-semibold text-accent-fg">
          {eyebrow}
        </motion.p>
      )}
      <motion.h2
        id={id}
        variants={fadeUp}
        className={`${eyebrow ? 'mt-3' : ''} max-w-3xl font-display text-h2 text-balance text-fg ${centered ? 'mx-auto' : ''}`}
      >
        {title}
      </motion.h2>
      {intro && (
        <motion.p
          variants={fadeUp}
          className={`mt-5 max-w-[40rem] text-lg/[1.7] text-pretty text-fg-muted ${centered ? 'mx-auto' : ''}`}
        >
          {intro}
        </motion.p>
      )}
    </div>
  )
}

export default SectionHeading
