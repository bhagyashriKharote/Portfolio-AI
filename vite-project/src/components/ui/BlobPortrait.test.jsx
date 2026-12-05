// BlobPortrait, docs/specs/hero-section.md AC 18-21, 23 (component level).
import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import BlobPortrait from './BlobPortrait.jsx'

describe('BlobPortrait', () => {
  it('18/19. renders the photo with alt, size and eager high-priority loading', () => {
    render(<BlobPortrait src="/me.jpg" alt="Portrait of Alex" initials="AM" fallbackLabel="Alex Morgan" />)
    const img = screen.getByRole('img', { name: 'Portrait of Alex' })
    expect(img.tagName).toBe('IMG')
    expect(img).toHaveAttribute('src', '/me.jpg')
    expect(img).toHaveAttribute('width', '800')
    expect(img).toHaveAttribute('height', '800')
    expect(img).toHaveAttribute('fetchpriority', 'high')
    expect(img.getAttribute('loading')).not.toBe('lazy')
    expect(screen.queryByText('AM')).not.toBeInTheDocument()
  })

  it('20. without src, shows an initials fallback with role="img" named by fallbackLabel', () => {
    const { container } = render(<BlobPortrait initials="AM" fallbackLabel="Alex Morgan" />)
    expect(container.querySelector('img')).toBeNull()
    const fallback = screen.getByRole('img', { name: 'Alex Morgan' })
    expect(fallback).toHaveTextContent('AM')
    // The initials are hidden from AT; the label carries the name.
    expect(screen.getByText('AM')).toHaveAttribute('aria-hidden', 'true')
  })

  it('21. defines the hero-blob clipPath in an aria-hidden svg', () => {
    render(<BlobPortrait initials="AM" fallbackLabel="Alex Morgan" />)
    const root = screen.getByTestId('hero-portrait')
    const clip = root.querySelector('clipPath#hero-blob')
    expect(clip).not.toBeNull()
    expect(clip.closest('svg')).toHaveAttribute('aria-hidden', 'true')
  })

  it('23. root is animated by default and sized by className', () => {
    render(<BlobPortrait initials="AM" fallbackLabel="Alex Morgan" className="w-44" />)
    const root = screen.getByTestId('hero-portrait')
    expect(root).toHaveAttribute('data-animated', 'true')
    expect(root).toHaveClass('relative', 'aspect-square', 'w-44')
  })

  it('has nothing focusable', () => {
    render(<BlobPortrait src="/me.jpg" alt="Portrait" initials="AM" fallbackLabel="Alex" />)
    const root = screen.getByTestId('hero-portrait')
    expect(root.querySelector('a, button, input, [tabindex]')).toBeNull()
  })
})
