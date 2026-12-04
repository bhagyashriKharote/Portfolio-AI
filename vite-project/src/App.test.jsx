import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import App from './App.jsx'

// Smoke test: proves the test setup works. Replace once real sections exist.
describe('App', () => {
  it('renders without crashing', () => {
    const { container } = render(<App />)
    expect(container).not.toBeEmptyDOMElement()
  })
})
