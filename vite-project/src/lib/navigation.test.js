// docs/specs/navbar-footer.md AC 4-7: pure navigation helpers and constants.
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { describe, expect, it } from 'vitest'
import { navItems } from '../data/navigation.js'
import {
  getNavItems,
  HIDE_MIN_DELTA,
  NAV_HEIGHT_PX,
  nextHideState,
  PIN_IDLE_MS,
  PIN_MAX_MS,
  SCROLLED_AT,
} from './navigation.js'

describe('getNavItems', () => {
  it('4. keeps navItems order, drops unmatched ids, handles empty/non-array input, never mutates', () => {
    const items = navItems.map((i) => ({ ...i }))
    const itemsSnapshot = JSON.stringify(items)
    const ids = ['projects', 'home', 'about', 'unknown']
    const idsSnapshot = [...ids]

    expect(getNavItems(items, ids).map((i) => i.id)).toEqual(['home', 'about', 'projects'])
    expect(getNavItems(items, [])).toEqual([])
    expect(getNavItems(items, undefined)).toEqual([])
    expect(getNavItems(items, 'home')).toEqual([])
    expect(getNavItems(items, { home: true })).toEqual([])

    expect(JSON.stringify(items)).toBe(itemsSnapshot)
    expect(ids).toEqual(idsSnapshot)
    expect(getNavItems(items, ids)).not.toBe(items)
  })

  it('5. Home only gives just Home; all ids give all 6 including the cta', () => {
    const homeOnly = getNavItems(navItems, ['home'])
    expect(homeOnly.map((i) => i.id)).toEqual(['home'])
    expect(homeOnly.some((i) => i.cta)).toBe(false)

    const all = getNavItems(navItems, navItems.map((i) => i.id))
    expect(all).toHaveLength(6)
    expect(all.find((i) => i.cta)?.id).toBe('contact')
  })
})

describe('nextHideState', () => {
  it('6. follows the threshold, delta and unchanged rules, and honours options', () => {
    expect(nextHideState({ hidden: true, anchorY: 300 }, 64)).toEqual({ hidden: false, anchorY: 64 })
    expect(nextHideState({ hidden: true, anchorY: 300 }, 10)).toEqual({ hidden: false, anchorY: 10 })
    expect(nextHideState({ hidden: false, anchorY: 200 }, 208)).toEqual({ hidden: true, anchorY: 208 })
    expect(nextHideState({ hidden: true, anchorY: 400 }, 392)).toEqual({ hidden: false, anchorY: 392 })
    expect(nextHideState({ hidden: true, anchorY: 400 }, 405)).toEqual({ hidden: true, anchorY: 400 })
    expect(nextHideState({ hidden: true, anchorY: 400 }, 395)).toEqual({ hidden: true, anchorY: 400 })
    expect(nextHideState({ hidden: false, anchorY: 200 }, 207)).toEqual({ hidden: false, anchorY: 200 })

    // custom threshold
    expect(nextHideState({ hidden: true, anchorY: 400 }, 150, { threshold: 200 })).toEqual({
      hidden: false,
      anchorY: 150,
    })
    // custom minDelta
    expect(nextHideState({ hidden: false, anchorY: 200 }, 203, { minDelta: 3 })).toEqual({
      hidden: true,
      anchorY: 203,
    })
    expect(nextHideState({ hidden: false, anchorY: 200 }, 210, { minDelta: 20 })).toEqual({
      hidden: false,
      anchorY: 200,
    })
  })
})

describe('constants', () => {
  it('7. NAV_HEIGHT_PX matches --nav-height in index.css; other constants match the spec', () => {
    expect(NAV_HEIGHT_PX).toBe(64)
    const css = fs.readFileSync(path.join(process.cwd(), 'src/index.css'), 'utf8')
    expect(css).toMatch(/--nav-height:\s*4rem/)
    expect(HIDE_MIN_DELTA).toBe(8)
    expect(SCROLLED_AT).toBe(8)
    expect(PIN_IDLE_MS).toBe(250)
    expect(PIN_MAX_MS).toBe(2000)
  })
})
