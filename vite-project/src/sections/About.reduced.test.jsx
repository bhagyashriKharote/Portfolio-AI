// docs/specs/about-section.md AC 28: About under reduced motion.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MotionConfig } from 'motion/react'
import About from './About.jsx'
import about from '../data/about.js'

afterEach(() => {
  vi.restoreAllMocks()
})

describe('About with reduced motion', () => {
  it('28. all content is in the document and nothing is logged', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(
      <MotionConfig reducedMotion="always">
        <About />
      </MotionConfig>,
    )
    expect(screen.getByRole('heading', { level: 2, name: about.heading.title })).toBeInTheDocument()
    for (const p of about.bio) expect(screen.getByText(p)).toBeInTheDocument()
    expect(screen.getByTestId('about-currently')).toHaveTextContent(about.currently)
    expect(screen.getAllByTestId('about-fact')).toHaveLength(3)
    const chips = within(screen.getByRole('list', { name: about.labels.focus })).getAllByRole('listitem')
    expect(chips).toHaveLength(5)
    expect(errorSpy).not.toHaveBeenCalled()
  })
})
