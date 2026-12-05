// docs/specs/navbar-footer.md AC 8-11: motion presets appended for the Navbar.
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { describe, expect, it } from 'vitest'
import {
  duration,
  ease,
  floatLoop,
  heroSequence,
  iconSwap,
  indicatorTransition,
  menuPanel,
  menuScrim,
  navReveal,
  photoIn,
} from './motion.js'

const animatedKeys = (state) => Object.keys(state).filter((k) => k !== 'transition').sort()

describe('navbar motion presets', () => {
  it('8. navReveal animates only y between 0 and -100% with base / inOut', () => {
    expect(navReveal.visible.y).toBe(0)
    expect(navReveal.hidden.y).toBe('-100%')
    for (const state of [navReveal.visible, navReveal.hidden]) {
      expect(animatedKeys(state)).toEqual(['y'])
      expect(state.transition.duration).toBe(duration.base)
      expect(state.transition.ease).toEqual(ease.inOut)
    }
  })

  it('9. menuPanel animates opacity and y, menuScrim only opacity; show base, exit fast', () => {
    for (const state of Object.values(menuPanel)) {
      expect(animatedKeys(state)).toEqual(['opacity', 'y'])
    }
    for (const state of Object.values(menuScrim)) {
      expect(animatedKeys(state)).toEqual(['opacity'])
    }
    for (const v of [menuPanel, menuScrim]) {
      expect(v.show.transition.duration).toBe(duration.base)
      expect(v.exit.transition.duration).toBe(duration.fast)
    }
    expect(menuPanel.hidden.y).toBe(-8)
    expect(menuPanel.exit.y).toBe(-8)
  })

  it('10. iconSwap animates only opacity, rotate and scale, every transition <= 0.2s', () => {
    for (const state of Object.values(iconSwap)) {
      for (const key of animatedKeys(state)) expect(['opacity', 'rotate', 'scale']).toContain(key)
      if (state.transition) expect(state.transition.duration).toBeLessThanOrEqual(0.2)
    }
    expect(iconSwap.show.transition).toBeDefined()
    expect(iconSwap.exit.transition).toBeDefined()
  })

  it('11. indicatorTransition equals ease.spring; new exports follow floatLoop; hero values unchanged', () => {
    expect(indicatorTransition).toEqual(ease.spring)

    const source = fs.readFileSync(path.join(process.cwd(), 'src/lib/motion.js'), 'utf8')
    const floatIdx = source.indexOf('export const floatLoop')
    expect(floatIdx).toBeGreaterThan(-1)
    for (const name of ['navReveal', 'menuPanel', 'menuScrim', 'iconSwap', 'indicatorTransition']) {
      const idx = source.indexOf(`export const ${name}`)
      expect(idx, name).toBeGreaterThan(floatIdx)
    }

    expect(heroSequence.show.transition).toMatchObject({ staggerChildren: 0.08, delayChildren: 0.1 })
    expect(photoIn.hidden).toMatchObject({ opacity: 0.4, scale: 0.92 })
    expect(photoIn.show).toMatchObject({ opacity: 1, scale: 1 })
    expect(photoIn.show.transition).toMatchObject({ duration: duration.slow, ease: ease.out })
    expect(floatLoop(12)).toEqual({
      duration: 12,
      delay: 0,
      repeat: Infinity,
      repeatType: 'mirror',
      ease: 'easeInOut',
    })
  })
})
