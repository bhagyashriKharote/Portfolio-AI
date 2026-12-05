// docs/specs/about-section.md AC 29-31: About in the section registry and in <App />.
// AC 32 is test 54 in App.layout.test.jsx.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import App from './App.jsx'
import About from './sections/About.jsx'
import { sections } from './sections/sections.js'
import about from './data/about.js'
import profile from './data/profile.js'

afterEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
  document.documentElement.style.overflow = ''
  vi.unstubAllGlobals()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe('About in the registry and App', () => {
  it('29. sections registry is home then about, with the About component', () => {
    expect(sections.map((s) => s.id)).toEqual(['home', 'about'])
    expect(sections.find((s) => s.id === 'about').Component).toBe(About)
  })

  it('30. main renders section#home then section#about; one h1 and one h2 on the page', () => {
    render(<App />)
    const main = screen.getByRole('main')
    expect(main.children[0].tagName).toBe('SECTION')
    expect(main.children[0]).toHaveAttribute('id', 'home')
    expect(main.children[1].tagName).toBe('SECTION')
    expect(main.children[1]).toHaveAttribute('id', 'about')

    const h1s = screen.getAllByRole('heading', { level: 1 })
    expect(h1s).toHaveLength(1)
    expect(h1s[0]).toHaveAccessibleName(profile.name)
    const h2s = screen.getAllByRole('heading', { level: 2 })
    expect(h2s).toHaveLength(1)
    expect(h2s[0]).toHaveAccessibleName(about.heading.title)
  })

  it('31. the Primary nav links to #about, and App renders without console.error', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<App />)
    const nav = screen.getByRole('navigation', { name: 'Primary' })
    expect(within(nav).getByRole('link', { name: 'About' })).toHaveAttribute('href', '#about')
    expect(errorSpy).not.toHaveBeenCalled()
  })
})
