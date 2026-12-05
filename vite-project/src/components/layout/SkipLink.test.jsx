// docs/specs/navbar-footer.md AC 28: skip link.
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import SkipLink from './SkipLink.jsx'

describe('SkipLink', () => {
  it('28. renders "Skip to content" to #main, visually hidden until focused; props override', () => {
    const { unmount } = render(<SkipLink />)
    const link = screen.getByRole('link', { name: 'Skip to content' })
    expect(link).toHaveAttribute('href', '#main')
    expect(link).toHaveClass('sr-only', 'focus:not-sr-only')
    unmount()

    render(<SkipLink label="Jump to page" target="#content" />)
    const custom = screen.getByRole('link', { name: 'Jump to page' })
    expect(custom).toHaveAttribute('href', '#content')
    expect(screen.queryByRole('link', { name: 'Skip to content' })).toBeNull()
  })
})
