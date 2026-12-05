import { describe, it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import App from './App.jsx'
import profile from './data/profile.js'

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

  // docs/specs/hero-section.md AC 42
  it('42. main starts with the #home Hero section and the page has one h1 named after the person', () => {
    const { container } = render(<App />)
    const main = screen.getByRole('main')
    expect(main.firstElementChild).toBe(container.querySelector('section#home'))
    const h1s = screen.getAllByRole('heading', { level: 1 })
    expect(h1s).toHaveLength(1)
    expect(h1s[0]).toHaveAccessibleName(profile.name)
  })
})
