// Criterion 26: App wraps its tree in <MotionConfig reducedMotion="user">.
import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from './App.jsx'

const captured = vi.hoisted(() => ({ props: null }))

vi.mock('motion/react', async (importOriginal) => {
  const actual = await importOriginal()
  return {
    ...actual,
    MotionConfig: (props) => {
      captured.props = props
      return <div data-motion-config="">{props.children}</div>
    },
  }
})

describe('App motion config', () => {
  it('renders main inside MotionConfig with reducedMotion="user"', () => {
    const { container } = render(<App />)
    expect(captured.props).not.toBeNull()
    expect(captured.props.reducedMotion).toBe('user')
    const wrapper = container.querySelector('[data-motion-config]')
    expect(container.firstElementChild).toBe(wrapper)
    expect(wrapper).toContainElement(screen.getByRole('main'))
    // The Hero name fades in (starts at opacity 0 in jsdom), so only assert presence.
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument()
  })
})
