// docs/specs/navbar-footer.md AC 39-47: mobile menu panel, tested through the Navbar.
import { act, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { navItems } from '../../data/navigation.js'
import useActiveSection from '../../hooks/useActiveSection.js'
import useHideOnScroll from '../../hooks/useHideOnScroll.js'
import { getNavItems } from '../../lib/navigation.js'
import Navbar from './Navbar.jsx'

vi.mock('../../hooks/useActiveSection.js', async (orig) => {
  const actual = await orig()
  return { default: vi.fn(actual.default) }
})
vi.mock('../../hooks/useHideOnScroll.js', async (orig) => {
  const actual = await orig()
  return { default: vi.fn(actual.default) }
})

beforeEach(async () => {
  const realActive = (await vi.importActual('../../hooks/useActiveSection.js')).default
  const realHide = (await vi.importActual('../../hooks/useHideOnScroll.js')).default
  useActiveSection.mockImplementation(realActive)
  useHideOnScroll.mockImplementation(realHide)
  useActiveSection.mockClear()
  useHideOnScroll.mockClear()
})

afterEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
  document.documentElement.style.overflow = ''
  vi.unstubAllGlobals()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const homeOnly = getNavItems(navItems, ['home'])
const nonCta = navItems.filter((i) => !i.cta)

const renderPage = (items = navItems) =>
  render(
    <>
      <Navbar items={items} />
      <main id="main" />
      <footer id="site-footer" />
    </>,
  )

const openMenu = async (user) => {
  await user.click(screen.getByRole('button', { name: 'Open menu' }))
  return document.getElementById('mobile-menu')
}

const burger = () => screen.getByRole('button', { name: /^(Open|Close) menu$/ })
const mainEl = () => document.getElementById('main')
const footerEl = () => document.getElementById('site-footer')

describe('MobileMenu', () => {
  it('39. opening shows the Menu nav with links in order, the Contact button and the menu socials', async () => {
    const user = userEvent.setup()
    const { unmount } = renderPage()
    const panel = await openMenu(user)
    expect(burger()).toHaveAttribute('aria-expanded', 'true')
    expect(burger()).toHaveAccessibleName('Close menu')
    expect(panel).toBeInTheDocument()

    const menuNav = within(panel).getByRole('navigation', { name: 'Menu' })
    expect(within(menuNav).getAllByRole('link').map((a) => a.textContent)).toEqual(nonCta.map((i) => i.label))
    const contact = within(panel).getByRole('link', { name: 'Contact' })
    expect(contact).toHaveAttribute('href', '#contact')
    expect(contact).toHaveAttribute('data-variant', 'primary')
    expect(contact).toHaveClass('w-full')
    expect(menuNav.contains(contact)).toBe(false)
    expect(within(panel).getByRole('list', { name: 'Social profiles (menu)' })).toBeInTheDocument()
    unmount()

    renderPage(homeOnly)
    const homePanel = await openMenu(user)
    expect(within(homePanel).getAllByRole('link', { name: 'Home' })).toHaveLength(1)
    expect(within(homePanel).queryByRole('link', { name: 'Contact' })).toBeNull()
  })

  it('40. opening focuses the first panel link', async () => {
    const user = userEvent.setup()
    renderPage()
    const panel = await openMenu(user)
    await waitFor(() => expect(document.activeElement).toBe(panel.querySelector('a')))
    expect(document.activeElement).toHaveAccessibleName('Home')
  })

  it('41. open locks scroll, makes main + footer inert (not the banner) and keeps the bar shown', async () => {
    const realHide = (await vi.importActual('../../hooks/useHideOnScroll.js')).default
    // Report "hidden" whenever not disabled, so the open state must override it.
    useHideOnScroll.mockImplementation((opts) => ({ ...realHide(opts), hidden: !opts?.disabled }))
    const user = userEvent.setup()
    renderPage()
    expect(screen.getByRole('banner')).toHaveAttribute('data-hidden', 'true')

    await openMenu(user)
    expect(document.documentElement.style.overflow).toBe('hidden')
    expect(mainEl()).toHaveAttribute('inert')
    expect(footerEl()).toHaveAttribute('inert')
    expect(screen.getByRole('banner')).not.toHaveAttribute('inert')
    expect(useHideOnScroll.mock.calls.at(-1)[0]).toEqual({ disabled: true })
    expect(screen.getByRole('banner')).toHaveAttribute('data-hidden', 'false')
  })

  it('42. Escape closes, returns focus to the hamburger, restores overflow and removes inert', async () => {
    document.documentElement.style.overflow = 'auto'
    const user = userEvent.setup()
    renderPage()
    await openMenu(user)
    expect(document.documentElement.style.overflow).toBe('hidden')

    await user.keyboard('{Escape}')
    expect(burger()).toHaveAttribute('aria-expanded', 'false')
    expect(burger()).toHaveAccessibleName('Open menu')
    expect(document.activeElement).toBe(burger())
    expect(document.documentElement.style.overflow).toBe('auto')
    expect(mainEl()).not.toHaveAttribute('inert')
    expect(footerEl()).not.toHaveAttribute('inert')
    await waitFor(() => expect(document.getElementById('mobile-menu')).toBeNull())
  })

  it('43. a scrim click closes and returns focus to the hamburger', async () => {
    const user = userEvent.setup()
    renderPage()
    await openMenu(user)
    await user.click(screen.getByTestId('mobile-menu-scrim'))
    expect(burger()).toHaveAttribute('aria-expanded', 'false')
    expect(document.activeElement).toBe(burger())
    await waitFor(() => expect(document.getElementById('mobile-menu')).toBeNull())
  })

  it('44. a panel link click closes, unlocks, is not default-prevented and does not move focus to the hamburger', async () => {
    const user = userEvent.setup()
    renderPage()
    const panel = await openMenu(user)

    const seen = []
    const listener = (e) => {
      if (e.target.closest?.('#mobile-menu')) seen.push(e.defaultPrevented)
    }
    document.addEventListener('click', listener)
    const about = within(panel).getByRole('link', { name: 'About' })
    await user.click(about)
    document.removeEventListener('click', listener)

    expect(seen).toEqual([false])
    expect(burger()).toHaveAttribute('aria-expanded', 'false')
    expect(document.documentElement.style.overflow).toBe('')
    expect(mainEl()).not.toHaveAttribute('inert')
    expect(footerEl()).not.toHaveAttribute('inert')
    expect(document.activeElement).not.toBe(burger())

    // The Contact button behaves the same.
    const panel2 = await openMenu(user)
    await user.click(within(panel2).getByRole('link', { name: 'Contact' }))
    expect(burger()).toHaveAttribute('aria-expanded', 'false')
    expect(document.documentElement.style.overflow).toBe('')
  })

  it('45. the viewport growing to 48rem closes the menu', async () => {
    const lists = new Map()
    vi.stubGlobal('matchMedia', (query) => {
      if (!lists.has(query)) lists.set(query, new Set())
      const set = lists.get(query)
      return {
        matches: false,
        media: query,
        onchange: null,
        addListener: (fn) => set.add(fn),
        removeListener: (fn) => set.delete(fn),
        addEventListener: (_t, fn) => set.add(fn),
        removeEventListener: (_t, fn) => set.delete(fn),
        dispatchEvent: () => false,
      }
    })
    const user = userEvent.setup()
    renderPage()
    await openMenu(user)
    const wide = lists.get('(min-width: 48rem)')
    expect(wide?.size).toBeGreaterThan(0)

    act(() => {
      for (const fn of [...wide]) fn({ matches: true, media: '(min-width: 48rem)' })
    })
    expect(burger()).toHaveAttribute('aria-expanded', 'false')
    expect(document.documentElement.style.overflow).toBe('')
    expect(wide.size).toBe(0)
  })

  it('46. unmounting while open restores overflow, removes inert and the keydown listener', async () => {
    document.documentElement.style.overflow = 'scroll'
    const removeSpy = vi.spyOn(document, 'removeEventListener')
    const user = userEvent.setup()
    // Keep main/footer outside the unmounted tree so the inert removal can be observed.
    const main = document.createElement('main')
    main.id = 'main'
    const footer = document.createElement('footer')
    footer.id = 'site-footer'
    document.body.append(main, footer)

    const { unmount } = render(<Navbar items={navItems} />)
    await openMenu(user)
    expect(main).toHaveAttribute('inert')
    unmount()

    expect(document.documentElement.style.overflow).toBe('scroll')
    expect(main).not.toHaveAttribute('inert')
    expect(footer).not.toHaveAttribute('inert')
    expect(removeSpy.mock.calls.some(([type]) => type === 'keydown')).toBe(true)
    main.remove()
    footer.remove()
  })

  it('47. only the active panel item has aria-current and the marker', async () => {
    useActiveSection.mockImplementation(() => 'about')
    const user = userEvent.setup()
    renderPage()
    const panel = await openMenu(user)
    const about = within(panel).getByRole('link', { name: 'About' })
    expect(about).toHaveAttribute('aria-current', 'location')
    expect(within(about).getByTestId('menu-active-marker')).toBeInTheDocument()
    expect(panel.querySelectorAll('[data-testid="menu-active-marker"]')).toHaveLength(1)
    const others = within(panel)
      .getAllByRole('link')
      .filter((a) => a !== about)
    for (const a of others) expect(a).not.toHaveAttribute('aria-current')
  })
})
