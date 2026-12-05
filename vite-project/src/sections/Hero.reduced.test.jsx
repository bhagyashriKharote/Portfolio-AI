// Hero under reduced motion, docs/specs/hero-section.md AC 24.
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import Hero from './Hero.jsx'
import HeroBackground from '../components/ui/HeroBackground.jsx'
import BlobPortrait from '../components/ui/BlobPortrait.jsx'
import profile from '../data/profile.js'
import socials from '../data/socials.js'

vi.mock('motion/react', async (importOriginal) => ({
  ...(await importOriginal()),
  useReducedMotion: () => true,
}))

describe('Hero with reduced motion', () => {
  it('24. background and portrait render static (data-animated="false")', () => {
    render(<Hero />)
    expect(screen.getByTestId('hero-background')).toHaveAttribute('data-animated', 'false')
    expect(screen.getByTestId('hero-portrait')).toHaveAttribute('data-animated', 'false')
  })

  it('24. all content is still in the document', () => {
    render(<Hero />)
    expect(screen.getByRole('heading', { level: 1, name: profile.name })).toBeInTheDocument()
    expect(screen.getByText(profile.role)).toBeInTheDocument()
    expect(screen.getByText(profile.pitch)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: profile.cta.projects })).toHaveAttribute('href', '#projects')
    expect(screen.getByRole('link', { name: profile.cta.resume })).toHaveAttribute('href', profile.resumeUrl)
    expect(screen.getByRole('list', { name: 'Social profiles' }).querySelectorAll('a')).toHaveLength(socials.length)
    expect(screen.getByRole('img', { name: profile.photoAlt })).toHaveAttribute('src', profile.photo)
  })

  it('24. HeroBackground alone is static and aria-hidden', () => {
    render(<HeroBackground />)
    const bg = screen.getByTestId('hero-background')
    expect(bg).toHaveAttribute('data-animated', 'false')
    expect(bg).toHaveAttribute('aria-hidden', 'true')
  })

  it('24. BlobPortrait fallback is static and still labelled', () => {
    render(<BlobPortrait src={null} initials="AM" fallbackLabel="Alex Morgan" />)
    expect(screen.getByTestId('hero-portrait')).toHaveAttribute('data-animated', 'false')
    expect(screen.getByRole('img', { name: 'Alex Morgan' })).toHaveTextContent('AM')
  })
})
