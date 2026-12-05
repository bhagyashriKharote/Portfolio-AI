import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import App from './App.jsx'

describe('App', () => {
  // Smoke test: proves the test setup works.
  it('renders without crashing', () => {
    const { container } = render(<App />)
    expect(container).not.toBeEmptyDOMElement()
  })

  it('renders one main landmark with id="main" and a single h1', () => {
    render(<App />)
    const mains = screen.getAllByRole('main')
    expect(mains).toHaveLength(1)
    expect(mains[0]).toHaveAttribute('id', 'main')
    expect(within(mains[0]).getAllByRole('heading', { level: 1 })).toHaveLength(1)
  })
})
