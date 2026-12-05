// docs/specs/navbar-footer.md AC 24-27: two-state theme toggle.
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ThemeToggle from './ThemeToggle.jsx'

const osPrefersDark = (dark) =>
  vi.stubGlobal('matchMedia', (query) => ({
    matches: dark && query === '(prefers-color-scheme: dark)',
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => false,
  }))

afterEach(() => {
  localStorage.clear()
  document.documentElement.className = ''
  vi.unstubAllGlobals()
})

describe('ThemeToggle', () => {
  it('24. OS light, nothing stored: "Switch to dark theme" with the moon icon only', () => {
    osPrefersDark(false)
    render(<ThemeToggle />)
    const button = screen.getByRole('button', { name: 'Switch to dark theme' })
    expect(button).toHaveAttribute('type', 'button')
    expect(button.querySelector('[data-icon="moon"]')).toBeInTheDocument()
    expect(button.querySelector('[data-icon="sun"]')).toBeNull()
  })

  it('25. clicking toggles the html class, stores the theme and renames the button', async () => {
    osPrefersDark(false)
    const user = userEvent.setup()
    render(<ThemeToggle />)

    await user.click(screen.getByRole('button', { name: 'Switch to dark theme' }))
    expect(document.documentElement).toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
    const lightButton = screen.getByRole('button', { name: 'Switch to light theme' })

    await user.click(lightButton)
    expect(document.documentElement).not.toHaveClass('dark')
    expect(localStorage.getItem('theme')).toBe('light')
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument()
  })

  it('26. follows the OS when nothing is stored; a stored choice wins over the OS', () => {
    osPrefersDark(true)
    const { unmount } = render(<ThemeToggle />)
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument()
    expect(document.documentElement).toHaveClass('dark')
    unmount()

    document.documentElement.className = ''
    localStorage.setItem('theme', 'light')
    render(<ThemeToggle />)
    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toBeInTheDocument()
    expect(document.documentElement).not.toHaveClass('dark')
  })

  it('27. icon is aria-hidden; button is 44px and has no aria-pressed', () => {
    render(<ThemeToggle />)
    const button = screen.getByRole('button', { name: /Switch to (dark|light) theme/ })
    const svg = button.querySelector('svg')
    expect(svg).toHaveAttribute('aria-hidden', 'true')
    expect(button).toHaveClass('size-11')
    expect(button).not.toHaveAttribute('aria-pressed')
  })
})
