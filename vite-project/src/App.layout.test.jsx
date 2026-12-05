// docs/specs/navbar-footer.md AC 53-58: App layout integration.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import App from './App.jsx'
import { navItems } from './data/navigation.js'
import profile from './data/profile.js'
import { sections } from './sections/sections.js'

afterEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
  document.documentElement.style.overflow = ''
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

const follows = (a, b) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)

describe('App layout', () => {
  it('53. DOM order: skip link, banner, main, contentinfo', () => {
    render(<App />)
    const skip = screen.getByRole('link', { name: 'Skip to content' })
    const banners = screen.getAllByRole('banner')
    const mains = screen.getAllByRole('main')
    const footers = screen.getAllByRole('contentinfo')
    expect(banners).toHaveLength(1)
    expect(mains).toHaveLength(1)
    expect(footers).toHaveLength(1)
    expect(follows(skip, banners[0])).toBe(true)
    expect(banners[0].contains(skip)).toBe(false)
    expect(follows(banners[0], mains[0])).toBe(true)
    expect(follows(mains[0], footers[0])).toBe(true)
    expect(mains[0].contains(footers[0])).toBe(false)
  })

  it('54. today the Primary nav has "Home" and "About" and there is no Contact link', () => {
    render(<App />)
    const links = within(screen.getByRole('navigation', { name: 'Primary' })).getAllByRole('link')
    expect(links.map((link) => link.textContent.trim())).toEqual(['Home', 'About'])
    expect(links[0]).toHaveAccessibleName('Home')
    expect(links[1]).toHaveAccessibleName('About')
    expect(screen.queryByRole('link', { name: 'Contact' })).toBeNull()
  })

  it('55. main is the skip target, starts with section#home, one h1 with the name', () => {
    render(<App />)
    const main = screen.getByRole('main')
    expect(main).toHaveAttribute('id', 'main')
    expect(main).toHaveAttribute('tabindex', '-1')
    expect(main.firstElementChild.tagName).toBe('SECTION')
    expect(main.firstElementChild).toHaveAttribute('id', 'home')
    const h1s = screen.getAllByRole('heading', { level: 1 })
    expect(h1s).toHaveLength(1)
    expect(h1s[0]).toHaveAccessibleName(profile.name)
  })

  it('56. every registered section has a nav id and a matching element in main, in order', () => {
    render(<App />)
    const main = screen.getByRole('main')
    const navIds = navItems.map((i) => i.id)
    const els = sections.map(({ id }) => {
      expect(navIds).toContain(id)
      const el = main.querySelector(`#${id}`)
      expect(el, id).not.toBeNull()
      return el
    })
    for (let i = 1; i < els.length; i++) expect(follows(els[i - 1], els[i])).toBe(true)
  })

  it('57. first Tab focuses the skip link, second the brand link', async () => {
    const user = userEvent.setup()
    render(<App />)
    document.body.focus()
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Skip to content' }))
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Alex Morgan, home' }))
  })

  it('58. renders without console.error and the "View Projects" click does not throw', async () => {
    const errorSpy = vi.spyOn(console, 'error')
    const user = userEvent.setup()
    render(<App />)
    expect(errorSpy).not.toHaveBeenCalled()
    const cta = screen.getByRole('link', { name: profile.cta.projects })
    expect(cta).toHaveAttribute('href', '#projects')
    await expect(user.click(cta)).resolves.not.toThrow()
    expect(errorSpy).not.toHaveBeenCalled()
  })
})
