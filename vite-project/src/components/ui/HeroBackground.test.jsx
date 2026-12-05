// HeroBackground, docs/specs/hero-section.md AC 22-23 (component level). Reduced motion: Hero.reduced.test.jsx.
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import HeroBackground from './HeroBackground.jsx'

describe('HeroBackground', () => {
  it('22. is aria-hidden, pointer-events-none, with no text and nothing focusable', () => {
    render(<HeroBackground />)
    const bg = screen.getByTestId('hero-background')
    expect(bg).toHaveAttribute('aria-hidden', 'true')
    expect(bg).toHaveClass('pointer-events-none', '-z-10')
    expect(bg.textContent.trim()).toBe('')
    expect(bg.querySelector('a, button, input, select, textarea, [tabindex]')).toBeNull()
  })

  it('23. is animated by default', () => {
    render(<HeroBackground />)
    expect(screen.getByTestId('hero-background')).toHaveAttribute('data-animated', 'true')
  })
})
