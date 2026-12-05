// Hero section, docs/specs/hero-section.md AC 1-23, 25-26 (AC 24 lives in Hero.reduced.test.jsx).
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Hero from './Hero.jsx'
import profile from '../data/profile.js'
import socials from '../data/socials.js'

const renderHero = (props) => render(<Hero {...props} />)
const section = () => screen.getByRole('region', { name: profile.name })
const projectsLink = () => screen.getByRole('link', { name: profile.cta.projects })
const resumeLink = () => screen.getByRole('link', { name: profile.cta.resume })
const socialList = () => screen.getByRole('list', { name: 'Social profiles' })
const socialLinks = () => within(socialList()).getAllByRole('link')
const isExternal = (href) => /^https?:\/\//.test(href)

const FOLLOWS = Node.DOCUMENT_POSITION_FOLLOWING

describe('Hero: structure and content', () => {
  it('1. renders section#home labelled by hero-heading, exposed as a region named after the person', () => {
    renderHero()
    const el = section()
    expect(el.tagName).toBe('SECTION')
    expect(el).toHaveAttribute('id', 'home')
    expect(el).toHaveAttribute('aria-labelledby', 'hero-heading')
  })

  it('2. has exactly one h1, id="hero-heading", text equal to profile.name', () => {
    renderHero()
    const h1s = section().querySelectorAll('h1')
    expect(h1s).toHaveLength(1)
    expect(h1s[0]).toHaveAttribute('id', 'hero-heading')
    expect(h1s[0]).toHaveTextContent(profile.name, { normalizeWhitespace: true })
    expect(h1s[0].textContent).toBe(profile.name)
    expect(screen.getByRole('heading', { level: 1, name: profile.name })).toBeInTheDocument()
  })

  it('3. renders the role as text outside any heading', () => {
    renderHero()
    const role = screen.getByText(profile.role)
    expect(role).toBeInTheDocument()
    expect(role.closest('h1,h2,h3,h4,h5,h6,[role="heading"]')).toBeNull()
  })

  it('4. renders the pitch inside a <p>', () => {
    renderHero()
    const pitch = screen.getByText(profile.pitch)
    expect(pitch.tagName).toBe('P')
  })

  it('5. shows the availability badge with an aria-hidden dot when set', () => {
    expect(profile.availability).toBeTruthy()
    renderHero()
    const badge = screen.getByText(profile.availability)
    expect(badge).toBeInTheDocument()
    expect(badge.tagName).toBe('P')
    const dot = badge.querySelector('span')
    expect(dot).not.toBeNull()
    expect(dot).toHaveAttribute('aria-hidden', 'true')
    expect(dot).toBeEmptyDOMElement()
  })

  it('5. renders a custom availability string', () => {
    renderHero({ profile: { ...profile, availability: 'Booked until March' } })
    expect(screen.getByText('Booked until March')).toBeInTheDocument()
  })

  it.each([
    ['null', null],
    ['empty string', ''],
    ['missing', undefined],
  ])('6. hides the badge when availability is %s', (_label, value) => {
    const variant = { ...profile }
    if (value === undefined) delete variant.availability
    else variant.availability = value
    renderHero({ profile: variant })
    expect(screen.queryByText(profile.availability)).not.toBeInTheDocument()
    // The name is still the first paragraph-level text: no empty badge pill is left behind.
    expect(section().querySelector('span[aria-hidden="true"].rounded-full')).toBeNull()
  })
})

describe('Hero: CTAs', () => {
  it('7. "View Projects" links to #projects, with no download and no target', () => {
    renderHero()
    const link = projectsLink()
    expect(link).toHaveAttribute('href', '#projects')
    expect(link).not.toHaveAttribute('download')
    expect(link).not.toHaveAttribute('target')
  })

  it('8. "Download Resume" links to profile.resumeUrl', () => {
    renderHero()
    expect(resumeLink()).toHaveAttribute('href', profile.resumeUrl)
  })

  it('9. resume link downloads as Alex-Morgan-Resume.pdf and has no target', () => {
    renderHero()
    expect(resumeLink()).toHaveAttribute('download', 'Alex-Morgan-Resume.pdf')
    expect(resumeLink()).not.toHaveAttribute('target')
  })

  it('9. download filename is derived from the name words', () => {
    renderHero({ profile: { ...profile, name: '  Jo   Ann  Lee ' } })
    expect(screen.getByRole('link', { name: profile.cta.resume })).toHaveAttribute('download', 'Jo-Ann-Lee-Resume.pdf')
  })

  it('10. resume accessible name is exactly the label; its svg is aria-hidden', () => {
    renderHero()
    const link = resumeLink()
    expect(link).toHaveAccessibleName(profile.cta.resume)
    const svg = link.querySelector('svg')
    expect(svg).not.toBeNull()
    expect(svg).toHaveAttribute('aria-hidden', 'true')
  })

  it('11. DOM order: projects, resume, then the first social link', () => {
    renderHero()
    const [firstSocial] = socialLinks()
    expect(projectsLink().compareDocumentPosition(resumeLink()) & FOLLOWS).toBeTruthy()
    expect(resumeLink().compareDocumentPosition(firstSocial) & FOLLOWS).toBeTruthy()
  })

  it('12. Tab order: projects, resume, socials in data order; nothing else in the Hero is focusable', async () => {
    const user = userEvent.setup()
    renderHero()
    const expected = [projectsLink(), resumeLink(), ...socialLinks()]
    expect(expected).toHaveLength(2 + socials.length)
    for (const el of expected) {
      await user.tab()
      expect(document.activeElement).toBe(el)
    }
    await user.tab()
    expect(section().contains(document.activeElement)).toBe(false)
  })
})

describe('Hero: social links', () => {
  it('13. has a "Social profiles" list with one link per item, in data order', () => {
    renderHero()
    const links = socialLinks()
    expect(links).toHaveLength(socials.length)
    links.forEach((link, i) => expect(link).toHaveAttribute('href', socials[i].href))
  })

  it('14. each social href matches its data item', () => {
    renderHero()
    for (const item of socials) {
      const name = isExternal(item.href) ? `${item.label} (opens in a new tab)` : item.label
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', item.href)
    }
  })

  it('15. external links open in a new tab with noopener noreferrer and say so in the name', () => {
    renderHero()
    const external = socials.filter((s) => isExternal(s.href))
    expect(external.length).toBeGreaterThan(0)
    for (const item of external) {
      const link = screen.getByRole('link', { name: `${item.label} (opens in a new tab)` })
      expect(link).toHaveAttribute('target', '_blank')
      const rel = link.getAttribute('rel').split(/\s+/)
      expect(rel).toEqual(expect.arrayContaining(['noopener', 'noreferrer']))
    }
  })

  it('16. mailto link has no target and is named by its label', () => {
    renderHero()
    const mail = socials.find((s) => s.href.startsWith('mailto:'))
    expect(mail).toBeDefined()
    const link = screen.getByRole('link', { name: mail.label })
    expect(link).toHaveAccessibleName(mail.label)
    expect(link).not.toHaveAttribute('target')
  })

  it('17. every social icon svg is aria-hidden', () => {
    renderHero()
    const svgs = socialList().querySelectorAll('svg')
    expect(svgs).toHaveLength(socials.length)
    svgs.forEach((svg) => expect(svg).toHaveAttribute('aria-hidden', 'true'))
  })

  it('13. renders injected socials', () => {
    renderHero({ socials: [{ id: 'x', label: 'Blog', href: '#blog', icon: 'FaLink' }] })
    const links = socialLinks()
    expect(links).toHaveLength(1)
    expect(links[0]).toHaveAccessibleName('Blog')
  })
})

describe('Hero: portrait', () => {
  it('18. renders the photo <img> with src = profile.photo and non-empty alt', () => {
    expect(profile.photoAlt.trim()).not.toBe('')
    renderHero()
    const img = screen.getByRole('img', { name: profile.photoAlt })
    expect(img.tagName).toBe('IMG')
    expect(img).toHaveAttribute('src', profile.photo)
  })

  it('19. <img> has width/height 800, fetchpriority high and is not lazy', () => {
    renderHero()
    const img = screen.getByRole('img', { name: profile.photoAlt })
    expect(img).toHaveAttribute('width', '800')
    expect(img).toHaveAttribute('height', '800')
    expect(img).toHaveAttribute('fetchpriority', 'high')
    expect(img.getAttribute('loading')).not.toBe('lazy')
  })

  it.each([
    ['null', null],
    ['empty string', ''],
  ])('20. with photo %s, shows the initials fallback instead of an <img>', (_label, photo) => {
    const { container } = renderHero({ profile: { ...profile, photo } })
    expect(container.querySelector('img')).toBeNull()
    const fallback = screen.getByRole('img', { name: profile.name })
    expect(fallback.tagName).not.toBe('IMG')
    expect(fallback).toHaveTextContent('AM')
  })

  it('20. initials use the first letter of a one-word name', () => {
    renderHero({ profile: { ...profile, name: 'cher', photo: null } })
    expect(screen.getByRole('img', { name: 'cher' })).toHaveTextContent(/^C$/)
  })

  it('21. clip-path svg is aria-hidden and defines clipPath#hero-blob', () => {
    renderHero()
    const clipPath = screen.getByTestId('hero-portrait').querySelector('clipPath#hero-blob')
    expect(clipPath).not.toBeNull()
    expect(clipPath.closest('svg')).toHaveAttribute('aria-hidden', 'true')
  })
})

describe('Hero: background and decoration', () => {
  it('22. background is aria-hidden, pointer-events-none, with nothing focusable and no text', () => {
    renderHero()
    const bg = screen.getByTestId('hero-background')
    expect(bg).toHaveAttribute('aria-hidden', 'true')
    expect(bg).toHaveClass('pointer-events-none')
    expect(bg.querySelector('a, button, input, select, textarea, [tabindex]')).toBeNull()
    expect(bg.textContent.trim()).toBe('')
  })

  it('23. background and portrait are animated by default', () => {
    renderHero()
    expect(screen.getByTestId('hero-background')).toHaveAttribute('data-animated', 'true')
    expect(screen.getByTestId('hero-portrait')).toHaveAttribute('data-animated', 'true')
  })

  it('25. no element in the Hero has a positive tabIndex', () => {
    renderHero()
    const positive = [...section().querySelectorAll('*')].filter((el) => el.tabIndex > 0)
    expect(positive).toEqual([])
  })

  describe('26. console', () => {
    afterEach(() => vi.restoreAllMocks())

    it('logs no React warnings or errors', () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => {})
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      renderHero()
      renderHero({ profile: { ...profile, photo: null, availability: null } })
      expect(error).not.toHaveBeenCalled()
      expect(warn).not.toHaveBeenCalled()
    })
  })
})
