// docs/specs/navbar-footer.md AC 1-3: navigation data.
import { describe, expect, it } from 'vitest'
import { navItems, navLabels } from './navigation.js'

describe('navigation data', () => {
  it('1. navItems has 6 unique items in page order with matching hrefs and labels', () => {
    expect(navItems.map((i) => i.id)).toEqual(['home', 'about', 'skills', 'experience', 'projects', 'contact'])
    expect(new Set(navItems.map((i) => i.id)).size).toBe(navItems.length)
    for (const item of navItems) {
      expect(item.href).toBe(`#${item.id}`)
      expect(typeof item.label).toBe('string')
      expect(item.label.trim().length).toBeGreaterThan(0)
    }
  })

  it('2. exactly one item has cta: true, and it is contact', () => {
    const ctas = navItems.filter((i) => i.cta)
    expect(ctas).toHaveLength(1)
    expect(ctas[0].id).toBe('contact')
    expect(ctas[0].cta).toBe(true)
  })

  it('3. navLabels has every key as a non-empty string; socials labels are distinct', () => {
    const keys = [
      'primaryNav',
      'menuNav',
      'skipLink',
      'brandSuffix',
      'openMenu',
      'closeMenu',
      'toDark',
      'toLight',
      'headerSocials',
      'menuSocials',
      'footerSocials',
      'backToTop',
      'builtWith',
    ]
    for (const key of keys) {
      expect(typeof navLabels[key], key).toBe('string')
      expect(navLabels[key].trim().length, key).toBeGreaterThan(0)
    }
    expect(navLabels.builtWith).toBe('Built with React & Tailwind')
    const socialLabels = [navLabels.headerSocials, navLabels.menuSocials, navLabels.footerSocials]
    expect(new Set(socialLabels).size).toBe(3)
    expect(socialLabels).not.toContain('Social profiles')
  })
})
