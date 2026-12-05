// Criterion 25: shared motion tokens and variants (docs/specs/foundation.md).
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { describe, expect, it } from 'vitest'
import { duration, ease, fadeIn, fadeUp, revealViewport, scaleIn, stagger } from './motion.js'

describe('motion tokens', () => {
  it('exports duration and ease values', () => {
    expect(duration).toEqual({ fast: 0.15, base: 0.3, slow: 0.6 })
    expect(ease.out).toEqual([0.22, 1, 0.36, 1])
    expect(ease.inOut).toEqual([0.65, 0, 0.35, 1])
    expect(ease.spring).toEqual({ type: 'spring', stiffness: 300, damping: 30 })
  })

  it('exports the fadeUp, fadeIn and scaleIn variants from the skill', () => {
    expect(fadeUp).toEqual({
      hidden: { opacity: 0, y: 24 },
      show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
    })
    expect(fadeIn).toEqual({
      hidden: { opacity: 0 },
      show: { opacity: 1, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
    })
    expect(scaleIn).toEqual({
      hidden: { opacity: 0, scale: 0.95 },
      show: { opacity: 1, scale: 1, transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] } },
    })
  })

  it('stagger() uses 0.08 / 0 by default and accepts overrides', () => {
    expect(stagger()).toEqual({ hidden: {}, show: { transition: { staggerChildren: 0.08, delayChildren: 0 } } })
    expect(stagger(0.1, 0.2).show.transition).toEqual({ staggerChildren: 0.1, delayChildren: 0.2 })
  })

  it('revealViewport animates once at 20% visibility', () => {
    expect(revealViewport).toEqual({ once: true, amount: 0.2 })
  })

  it('contains the skill code block verbatim', () => {
    const skill = fs.readFileSync(
      path.join(process.cwd(), '..', '.claude/skills/motion-ui-animation/SKILL.md'),
      'utf8',
    )
    const section = skill.slice(skill.indexOf('src/lib/motion.js'))
    const code = section.match(/```js\r?\n([\s\S]*?)```/)[1]
    const norm = (t) => t.replace(/\r\n/g, '\n').trim()
    const source = fs.readFileSync(path.join(process.cwd(), 'src/lib/motion.js'), 'utf8')
    // Hero later appends heroSequence / floatLoop, so only require the block as a prefix.
    expect(norm(source).startsWith(norm(code))).toBe(true)
  })
})
