// docs/specs/about-section.md AC 13-27: About section (AC 28 lives in About.reduced.test.jsx).
// In jsdom the reveal never fires, so content stays at opacity 0: assert presence, not visibility.
import fs from 'node:fs'
import path from 'node:path'
import process from 'node:process'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, within } from '@testing-library/react'
import About from './About.jsx'
import about from '../data/about.js'
import profile from '../data/profile.js'

const FOLLOWS = Node.DOCUMENT_POSITION_FOLLOWING
const section = () => screen.getByRole('region', { name: about.heading.title })
const tiles = () => [...section().querySelectorAll('[data-testid="about-fact"]')]
const tile = (id) => section().querySelector(`[data-testid="about-fact"][data-stat-id="${id}"]`)
const dd = (id) => tile(id).querySelector('dd')

afterEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
  vi.unstubAllGlobals()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('About: structure', () => {
  it('13. renders section#about labelled by about-heading, exposed as a region', () => {
    render(<About />)
    const el = section()
    expect(el.tagName).toBe('SECTION')
    expect(el).toHaveAttribute('id', 'about')
    expect(el).toHaveAttribute('aria-labelledby', 'about-heading')
  })

  it('14. one h2 (about-heading), no h1, two h3s (facts sr-only, focus visible)', () => {
    render(<About />)
    const s = within(section())
    const h2s = s.getAllByRole('heading', { level: 2 })
    expect(h2s).toHaveLength(1)
    expect(h2s[0]).toHaveAttribute('id', 'about-heading')
    expect(h2s[0]).toHaveAccessibleName(about.heading.title)
    expect(s.queryAllByRole('heading', { level: 1 })).toHaveLength(0)
    const h3s = s.getAllByRole('heading', { level: 3 })
    expect(h3s.map((h) => h.textContent)).toEqual([about.labels.facts, about.labels.focus])
    expect(h3s[0]).toHaveClass('sr-only')
    expect(h3s[1]).not.toHaveClass('sr-only')
  })

  it('15. the eyebrow is a <p> before the h2', () => {
    render(<About />)
    const eyebrow = within(section()).getByText(about.heading.eyebrow, { selector: 'p' })
    const h2 = within(section()).getByRole('heading', { level: 2 })
    expect(eyebrow.tagName).toBe('P')
    expect(eyebrow.compareDocumentPosition(h2) & FOLLOWS).toBeTruthy()
  })

  it('16. bio paragraphs render in order; lead is text-fg, the rest text-fg-muted', () => {
    render(<About />)
    const paras = about.bio.map((text) => within(section()).getByText(text))
    expect(paras).toHaveLength(about.bio.length)
    paras.forEach((p, i) => {
      expect(p.tagName).toBe('P')
      expect(p.textContent).toBe(about.bio[i])
      if (i > 0) expect(paras[i - 1].compareDocumentPosition(p) & FOLLOWS).toBeTruthy()
    })
    expect(paras[0]).toHaveClass('text-fg')
    expect(paras[0]).not.toHaveClass('text-fg-muted')
    for (const p of paras.slice(1)) expect(p).toHaveClass('text-fg-muted')
  })

  it('17. currently line shows text and a hidden dot; hidden when empty or whitespace', () => {
    render(<About />)
    const line = screen.getByTestId('about-currently')
    expect(line).toHaveTextContent(about.currently)
    expect(within(line).getByText(about.currently).textContent).toBe(about.currently)
    expect(line.querySelector('[aria-hidden="true"]')).not.toBeNull()
    cleanup()

    for (const currently of ['', '   ']) {
      render(<About about={{ ...about, currently }} />)
      expect(screen.queryByTestId('about-currently')).toBeNull()
      cleanup()
    }
  })
})

describe('About: fact tiles', () => {
  it('18. one <dl> labelled by the facts h3, with 3 tiles of dt + dd in data order', () => {
    render(<About />)
    const dls = section().querySelectorAll('dl')
    expect(dls).toHaveLength(1)
    expect(dls[0]).toHaveAttribute('aria-labelledby', 'about-facts-heading')
    expect(tiles().map((t) => t.dataset.statId)).toEqual(['years', 'apps', 'location'])
    tiles().forEach((t, i) => {
      expect(dls[0].contains(t)).toBe(true)
      const kids = [...t.children]
      expect(kids.map((k) => k.tagName)).toEqual(['DT', 'DD'])
      expect(kids[0].textContent).toBe(about.stats[i].label)
    })
  })

  it('19. default values: years from profile + suffix, apps literal, location from profile', () => {
    render(<About />)
    expect(dd('years').textContent).toBe(`${profile.yearsOfExperience}+`)
    expect(dd('years').textContent).toBe('7+')
    expect(dd('apps').textContent).toBe('40+')
    expect(dd('location').textContent).toBe(profile.location)
  })

  it('20. values come from the profile prop', () => {
    render(<About profile={{ ...profile, yearsOfExperience: 12, location: 'Pune, India' }} />)
    expect(dd('years').textContent).toBe('12+')
    expect(dd('location').textContent).toBe('Pune, India')
  })

  it('21. stats with empty resolved values are skipped, never printing undefined/null', () => {
    render(<About profile={{ ...profile, location: '' }} />)
    expect(tiles().map((t) => t.dataset.statId)).toEqual(['years', 'apps'])
    expect(section().textContent).not.toMatch(/undefined|null/)
    cleanup()

    render(<About profile={{ ...profile, yearsOfExperience: undefined }} />)
    expect(tile('years')).toBeNull()
    expect(tiles().map((t) => t.dataset.statId)).toEqual(['apps', 'location'])
    expect(section().textContent).not.toMatch(/undefined|null/)
    cleanup()

    render(<About profile={{ ...profile, yearsOfExperience: null, location: '   ' }} />)
    expect(tiles().map((t) => t.dataset.statId)).toEqual(['apps'])
    expect(section().textContent).not.toMatch(/undefined|null/)
  })

  it('22. kinds: location is a wide text tile, number tiles use primary-700 values', () => {
    render(<About />)
    expect(tile('location')).toHaveAttribute('data-kind', 'text')
    expect(tile('location')).toHaveClass('col-span-2')
    for (const id of ['years', 'apps']) {
      expect(tile(id)).toHaveAttribute('data-kind', 'number')
      expect(tile(id)).not.toHaveClass('col-span-2')
      expect(dd(id)).toHaveClass('text-primary-700')
    }
  })
})

describe('About: focus areas, a11y and motion', () => {
  it('23. the Focus areas list has one item per focus area, in order', () => {
    render(<About />)
    const list = screen.getByRole('list', { name: about.labels.focus })
    expect(list).toBe(screen.getByRole('list', { name: 'Focus areas' }))
    const items = within(list).getAllByRole('listitem')
    expect(items).toHaveLength(about.focusAreas.length)
    expect(items.map((li) => li.textContent)).toEqual(about.focusAreas)
    expect(items.map((li) => li.textContent)).toEqual(['SAPUI5', 'Fiori Elements', 'SAP BTP', 'CAP', 'OData'])
  })

  it('24. no images, svgs, links or buttons (nothing focusable)', () => {
    render(<About />)
    const el = section()
    expect(el.querySelector('img, [role="img"], svg')).toBeNull()
    expect(within(el).queryAllByRole('link')).toHaveLength(0)
    expect(within(el).queryAllByRole('button')).toHaveLength(0)
    expect(el.querySelector('a, button, input, select, textarea, [tabindex]')).toBeNull()
  })

  it('25. the divider is decorative, empty, and sits before the reveal wrapper', () => {
    render(<About />)
    const divider = screen.getByTestId('about-divider')
    const reveal = screen.getByTestId('about-reveal')
    expect(section().contains(divider)).toBe(true)
    expect(divider).toHaveAttribute('aria-hidden', 'true')
    expect(divider.textContent).toBe('')
    expect(divider.compareDocumentPosition(reveal) & FOLLOWS).toBeTruthy()
  })

  it('26. motion wiring: hidden-variant children of the reveal; tokens from motion.js only', () => {
    render(<About />)
    const reveal = screen.getByTestId('about-reveal')
    expect(section().contains(reveal)).toBe(true)
    const h2 = within(section()).getByRole('heading', { level: 2 })
    const lead = within(section()).getByText(about.bio[0])
    for (const el of [h2, lead, tiles()[0]]) {
      expect(reveal.contains(el)).toBe(true)
      expect(el.style.opacity).toBe('0')
    }

    const src = fs.readFileSync(path.join(process.cwd(), 'src/sections/About.jsx'), 'utf8')
    expect(src).toMatch(/from\s+['"]\.\.\/lib\/motion\.js['"]/)
    expect(src).toContain('whileInView')
    expect(src).toContain('revealViewport')
    expect(src).not.toContain('duration:')
    expect(src).not.toContain('transition={{')
  })

  it('27. defaults come from about.js and profile.js; a custom about prop wins; no console.error', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<About />)
    expect(screen.getByRole('heading', { level: 2, name: about.heading.title })).toBeInTheDocument()
    expect(screen.getByText(about.bio[0])).toBeInTheDocument()
    expect(screen.getByText('7+')).toBeInTheDocument()
    cleanup()

    const custom = { ...about, heading: { ...about.heading, title: 'A different title' } }
    render(<About about={custom} />)
    expect(screen.getByRole('heading', { level: 2, name: 'A different title' })).toBeInTheDocument()
    expect(screen.queryByText(about.heading.title)).toBeNull()
    expect(errorSpy).not.toHaveBeenCalled()
  })
})
