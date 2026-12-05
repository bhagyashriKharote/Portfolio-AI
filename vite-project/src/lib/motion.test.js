// Criterion 25: shared motion tokens and variants (docs/specs/foundation.md).
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { describe, expect, it } from 'vitest'
import {
  duration,
  ease,
  fadeIn,
  fadeUp,
  floatLoop,
  heroSequence,
  photoIn,
  revealViewport,
  scaleIn,
  stagger,
} from './motion.js'

// Hero additions, docs/specs/hero-section.md AC 27-30.
describe('motion tokens: Hero additions', () => {
  it('27. heroSequence staggers 0.08 with a 0.1 delay', () => {
    expect(heroSequence.show.transition.staggerChildren).toBe(0.08)
    expect(heroSequence.show.transition.delayChildren).toBe(0.1)
  })

  it('28. the 6-item sequence fits the 1.2s budget', () => {
    const { staggerChildren, delayChildren } = heroSequence.show.transition
    expect(delayChildren + 5 * staggerChildren + duration.slow).toBeLessThanOrEqual(1.2)
  })

  it('29. photoIn never starts fully transparent and ends at full size', () => {
    expect(photoIn.hidden.opacity).toBeGreaterThan(0)
    expect(photoIn.hidden.opacity).toBeGreaterThanOrEqual(0.4)
    expect(photoIn.hidden.scale).toBeLessThan(1)
    expect(photoIn.show).toMatchObject({ opacity: 1, scale: 1 })
    expect(photoIn.show.transition.duration).toBe(duration.slow)
  })

  it('30. floatLoop clamps duration to 8-20s and loops forever, mirrored', () => {
    expect(floatLoop(12)).toMatchObject({ duration: 12, delay: 0, repeat: Infinity, repeatType: 'mirror' })
    expect(floatLoop(12).ease).toBeDefined()
    expect(floatLoop(4).duration).toBe(8)
    expect(floatLoop(30).duration).toBe(20)
    expect(floatLoop(10, 1).delay).toBe(1)
  })

  it('30. original skill exports are still present', () => {
    for (const v of [duration, ease, fadeUp, fadeIn, scaleIn, stagger, revealViewport]) expect(v).toBeDefined()
    // Values are asserted unchanged by the "motion tokens" block below.
  })
})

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
