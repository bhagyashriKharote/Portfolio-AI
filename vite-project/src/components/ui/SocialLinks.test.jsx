// SocialLinks, docs/specs/hero-section.md AC 39-41 (plus external/mailto behaviour from section 4).
import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import SocialLinks from './SocialLinks.jsx'
import socials from '../../data/socials.js'

describe('SocialLinks', () => {
  it('39. renders a <ul> labelled "Social profiles" with one <li> per item', () => {
    render(<SocialLinks items={socials} />)
    const list = screen.getByRole('list', { name: 'Social profiles' })
    expect(list.tagName).toBe('UL')
    expect(within(list).getAllByRole('listitem')).toHaveLength(socials.length)
  })

  it('39. uses a custom label when given', () => {
    render(<SocialLinks items={socials} label="Find me online" />)
    expect(screen.getByRole('list', { name: 'Find me online' })).toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Social profiles' })).not.toBeInTheDocument()
  })

  it('39. links follow data order', () => {
    render(<SocialLinks items={socials} />)
    const hrefs = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(hrefs).toEqual(socials.map((s) => s.href))
  })

  it('40. an unknown icon name still renders the link with a fallback icon', () => {
    render(<SocialLinks items={[{ id: 'blog', label: 'Blog', href: 'https://blog.example.com', icon: 'NoSuchIcon' }]} />)
    const link = screen.getByRole('link', { name: 'Blog (opens in a new tab)' })
    expect(link).toHaveAttribute('href', 'https://blog.example.com')
    const svg = link.querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg).toHaveAttribute('aria-hidden', 'true')
  })

  it('41. each link has the 44px hit area class size-11', () => {
    render(<SocialLinks items={socials} />)
    for (const link of screen.getAllByRole('link')) expect(link).toHaveClass('size-11')
  })

  it('external links: target=_blank, rel noopener noreferrer, "(opens in a new tab)" name', () => {
    render(<SocialLinks items={[{ id: 'gh', label: 'GitHub', href: 'http://github.com/x', icon: 'FaGithub' }]} />)
    const link = screen.getByRole('link', { name: 'GitHub (opens in a new tab)' })
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')
  })

  it('non-http links (mailto, #) get no target and are named by their label', () => {
    render(
      <SocialLinks
        items={[
          { id: 'mail', label: 'Email', href: 'mailto:a@example.com', icon: 'FaEnvelope' },
          { id: 'top', label: 'Top', href: '#home', icon: 'FaLink' },
        ]}
      />,
    )
    for (const name of ['Email', 'Top']) {
      const link = screen.getByRole('link', { name })
      expect(link).toHaveAccessibleName(name)
      expect(link).not.toHaveAttribute('target')
      expect(link).not.toHaveAttribute('rel')
    }
  })

  it('icons are aria-hidden and not focusable', () => {
    const { container } = render(<SocialLinks items={socials} />)
    for (const svg of container.querySelectorAll('svg')) {
      expect(svg).toHaveAttribute('aria-hidden', 'true')
      expect(svg).toHaveAttribute('focusable', 'false')
    }
  })
})
