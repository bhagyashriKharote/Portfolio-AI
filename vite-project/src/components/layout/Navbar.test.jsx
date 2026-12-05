// docs/specs/navbar-footer.md AC 29-38: header bar.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { navItems } from '../../data/navigation.js'
import socials from '../../data/socials.js'
import useActiveSection from '../../hooks/useActiveSection.js'
import useHideOnScroll from '../../hooks/useHideOnScroll.js'
import { getNavItems } from '../../lib/navigation.js'
import Navbar from './Navbar.jsx'

// Both hooks are spies that run the real implementation unless a test overrides them.
vi.mock('../../hooks/useActiveSection.js', async (orig) => {
  const actual = await orig()
  return { default: vi.fn(actual.default) }
})
vi.mock('../../hooks/useHideOnScroll.js', async (orig) => {
  const actual = await orig()
  return { default: vi.fn(actual.default) }
})

let realActive
let realHide
beforeEach(async () => {
  realActive = (await vi.importActual('../../hooks/useActiveSection.js')).default
  realHide = (await vi.importActual('../../hooks/useHideOnScroll.js')).default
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
})

const homeOnly = getNavItems(navItems, ['home'])
const primaryNav = () => screen.getByRole('navigation', { name: 'Primary' })
const lastHideArg = () => useHideOnScroll.mock.calls.at(-1)?.[0]

describe('Navbar', () => {
  it('29. one banner with a Primary navigation and no headings', () => {
    render(<Navbar items={homeOnly} />)
    const banners = screen.getAllByRole('banner')
    expect(banners).toHaveLength(1)
    expect(within(banners[0]).getByRole('navigation', { name: 'Primary' })).toBeInTheDocument()
    expect(within(banners[0]).queryByRole('heading')).toBeNull()
  })

  it('30. brand links to #home, named "Alex Morgan, home", initials aria-hidden', () => {
    render(<Navbar items={homeOnly} />)
    const brand = screen.getByRole('link', { name: 'Alex Morgan, home' })
    expect(brand).toHaveAttribute('href', '#home')
    const tile = within(brand).getByText('AM')
    expect(tile.closest('[aria-hidden="true"]')).not.toBeNull()
  })

  it('31. Home only: Primary nav has one "Home" link and there is no Contact', () => {
    render(<Navbar items={homeOnly} />)
    const links = within(primaryNav()).getAllByRole('link')
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveAccessibleName('Home')
    expect(links[0]).toHaveAttribute('href', '#home')
    expect(within(screen.getByRole('banner')).queryByRole('link', { name: 'Contact' })).toBeNull()
  })

  it('32. all items: 5 text links in order, Contact is a primary button outside the nav', () => {
    render(<Navbar items={navItems} />)
    const names = within(primaryNav())
      .getAllByRole('link')
      .map((a) => a.textContent)
    expect(names).toEqual(['Home', 'About', 'Skills', 'Experience', 'Projects'])
    const contact = within(screen.getByRole('banner')).getByRole('link', { name: 'Contact' })
    expect(contact).toHaveAttribute('href', '#contact')
    expect(contact).toHaveAttribute('data-variant', 'primary')
    expect(primaryNav().contains(contact)).toBe(false)
  })

  it('33. DOM order: brand, nav links, socials, toggle, Contact, hamburger', () => {
    render(<Navbar items={navItems} />)
    const banner = screen.getByRole('banner')
    const ordered = [
      within(banner).getByRole('link', { name: 'Alex Morgan, home' }),
      ...within(primaryNav()).getAllByRole('link'),
      within(banner).getByRole('list', { name: 'Social profiles (header)' }),
      within(banner).getByRole('button', { name: /Switch to (dark|light) theme/ }),
      within(banner).getByRole('link', { name: 'Contact' }),
      within(banner).getByRole('button', { name: 'Open menu' }),
    ]
    for (let i = 1; i < ordered.length; i++) {
      const pos = ordered[i - 1].compareDocumentPosition(ordered[i])
      expect(pos & Node.DOCUMENT_POSITION_FOLLOWING, `item ${i}`).toBeTruthy()
    }
  })

  it('34. active state: Home by default; follows the hook; Contact gets aria-current without an indicator', () => {
    const { unmount } = render(<Navbar items={navItems} />)
    const home = within(primaryNav()).getByRole('link', { name: 'Home' })
    expect(home).toHaveAttribute('aria-current', 'location')
    const banner = screen.getByRole('banner')
    const current = within(banner)
      .getAllByRole('link')
      .filter((a) => a.hasAttribute('aria-current'))
    expect(current).toEqual([home])
    const indicators = document.querySelectorAll('[data-testid="nav-indicator"]')
    expect(indicators).toHaveLength(1)
    expect(home.contains(indicators[0])).toBe(true)
    unmount()

    useActiveSection.mockImplementation(() => 'projects')
    const second = render(<Navbar items={navItems} />)
    const projects = within(primaryNav()).getByRole('link', { name: 'Projects' })
    expect(projects).toHaveAttribute('aria-current', 'location')
    expect(within(primaryNav()).getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current')
    expect(projects.querySelector('[data-testid="nav-indicator"]')).toBeInTheDocument()
    expect(document.querySelectorAll('[data-testid="nav-indicator"]')).toHaveLength(1)
    second.unmount()

    useActiveSection.mockImplementation(() => 'contact')
    render(<Navbar items={navItems} />)
    const contact = within(screen.getByRole('banner')).getByRole('link', { name: 'Contact' })
    expect(contact).toHaveAttribute('aria-current', 'location')
    expect(document.querySelector('[data-testid="nav-indicator"]')).toBeNull()
    for (const a of within(primaryNav()).getAllByRole('link')) expect(a).not.toHaveAttribute('aria-current')
  })

  it('35. header socials list and a theme toggle are in the banner', () => {
    render(<Navbar items={homeOnly} />)
    const banner = screen.getByRole('banner')
    const list = within(banner).getByRole('list', { name: 'Social profiles (header)' })
    expect(within(list).getAllByRole('link')).toHaveLength(socials.length)
    expect(within(banner).getByRole('button', { name: /^Switch to (dark|light) theme$/ })).toBeInTheDocument()
  })

  it('36. hidden / scrolled states map to data attributes and background classes', () => {
    useHideOnScroll.mockImplementation(() => ({ hidden: true, scrolled: true, pin: () => {} }))
    const { unmount } = render(<Navbar items={homeOnly} />)
    let header = screen.getByRole('banner')
    expect(header).toHaveAttribute('data-hidden', 'true')
    expect(header).toHaveAttribute('data-scrolled', 'true')
    expect(header).toHaveClass('backdrop-blur-md')
    unmount()

    useHideOnScroll.mockImplementation(() => ({ hidden: false, scrolled: false, pin: () => {} }))
    render(<Navbar items={homeOnly} />)
    header = screen.getByRole('banner')
    expect(header).toHaveAttribute('data-hidden', 'false')
    expect(header).toHaveClass('bg-transparent')
    expect(header).not.toHaveClass('backdrop-blur-md')
  })

  it('37. keyboard focus in the header disables hiding; pointer focus does not', async () => {
    useHideOnScroll.mockImplementation(() => ({ hidden: false, scrolled: false, pin: () => {} }))
    const user = userEvent.setup()
    render(
      <>
        <Navbar items={homeOnly} />
        <button type="button">Outside</button>
      </>,
    )
    expect(lastHideArg()).toEqual({ disabled: false })

    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Alex Morgan, home' }))
    expect(lastHideArg()).toEqual({ disabled: true })

    await user.click(screen.getByRole('button', { name: 'Outside' }))
    expect(lastHideArg()).toEqual({ disabled: false })

    const brand = screen.getByRole('link', { name: 'Alex Morgan, home' })
    brand.addEventListener('click', (e) => e.preventDefault())
    await user.click(brand)
    expect(document.activeElement).toBe(brand)
    expect(lastHideArg()).toEqual({ disabled: false })
  })

  it('38. hamburger is "Open menu", collapsed, controls #mobile-menu, md:hidden; no panel while closed', () => {
    render(<Navbar items={homeOnly} />)
    const burger = screen.getByRole('button', { name: 'Open menu' })
    expect(burger).toHaveAttribute('aria-expanded', 'false')
    expect(burger).toHaveAttribute('aria-controls', 'mobile-menu')
    expect(burger).toHaveAttribute('type', 'button')
    expect(burger).toHaveClass('md:hidden')
    expect(document.getElementById('mobile-menu')).toBeNull()
  })
})
