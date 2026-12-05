// docs/specs/navbar-footer.md AC 48-52: site footer.
import { render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { navItems, navLabels } from '../../data/navigation.js'
import profile from '../../data/profile.js'
import socials from '../../data/socials.js'
import Footer from './Footer.jsx'

afterEach(() => {
  vi.useRealTimers()
})

describe('Footer', () => {
  it('48. one contentinfo with id site-footer, no navigation and no heading', () => {
    render(<Footer />)
    const footers = screen.getAllByRole('contentinfo')
    expect(footers).toHaveLength(1)
    const [footer] = footers
    expect(footer).toHaveAttribute('id', 'site-footer')
    expect(within(footer).queryByRole('navigation')).toBeNull()
    expect(within(footer).queryByRole('heading')).toBeNull()
  })

  it('49. socials list "Social profiles (footer)" with every social link', () => {
    render(<Footer />)
    const list = screen.getByRole('list', { name: 'Social profiles (footer)' })
    const links = within(list).getAllByRole('link')
    expect(links).toHaveLength(socials.length)
    expect(links.map((a) => a.getAttribute('href'))).toEqual(socials.map((s) => s.href))
  })

  it('50. copyright uses the current year, or the year prop', () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2031-06-01'))
    const { unmount } = render(<Footer />)
    const p = screen.getByText(`© 2031 ${profile.name}`)
    expect(p.tagName).toBe('P')
    expect(p.textContent).toBe('© 2031 Alex Morgan')
    unmount()

    render(<Footer year={1999} />)
    expect(screen.getByText('© 1999 Alex Morgan').tagName).toBe('P')
  })

  it('51. "Back to top" links to #home with an aria-hidden arrow', () => {
    render(<Footer />)
    const link = screen.getByRole('link', { name: 'Back to top' })
    expect(link).toHaveAttribute('href', '#home')
    expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('52. shows the built-with line and no nav links; only socials + Back to top', () => {
    render(<Footer />)
    const footer = screen.getByRole('contentinfo')
    expect(within(footer).getByText(navLabels.builtWith)).toBeInTheDocument()
    for (const item of navItems) {
      expect(within(footer).queryByRole('link', { name: item.label })).toBeNull()
    }
    const links = within(footer).getAllByRole('link')
    expect(links).toHaveLength(socials.length + 1)
    const socialList = within(footer).getByRole('list', { name: 'Social profiles (footer)' })
    const nonSocial = links.filter((a) => !socialList.contains(a))
    expect(nonSocial).toHaveLength(1)
    expect(nonSocial[0]).toHaveAccessibleName('Back to top')
  })
})
