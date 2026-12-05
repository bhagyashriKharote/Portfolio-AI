// Gap tests for useTheme (criteria 18-24 and the spec's Behaviour list) not covered
// by useTheme.test.js.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import useThemeDefault, { useTheme } from './useTheme.js'

function mockMatchMedia(initialDark) {
  const listeners = new Set()
  const mql = {
    matches: initialDark,
    media: '(prefers-color-scheme: dark)',
    addEventListener: vi.fn((_, fn) => listeners.add(fn)),
    removeEventListener: vi.fn((_, fn) => listeners.delete(fn)),
  }
  vi.spyOn(window, 'matchMedia').mockImplementation(() => mql)
  return {
    listeners,
    fire(dark) {
      mql.matches = dark
      listeners.forEach((fn) => fn({ matches: dark }))
    },
  }
}

const isDark = () => document.documentElement.classList.contains('dark')

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
  document.documentElement.classList.remove('dark')
})

describe('useTheme (gaps)', () => {
  it('has a default export equal to the named export', () => {
    expect(useThemeDefault).toBe(useTheme)
  })

  it('18. exposes the documented API shape', () => {
    const { result } = renderHook(() => useTheme())
    expect(typeof result.current.setTheme).toBe('function')
    expect(typeof result.current.toggleTheme).toBe('function')
  })

  it('resolves system to dark when the OS prefers dark at mount', () => {
    mockMatchMedia(true)
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('system')
    expect(result.current.resolvedTheme).toBe('dark')
    expect(isDark()).toBe(true)
  })

  it('20. setTheme("system") removes a previously stored key and keeps state "system"', () => {
    localStorage.setItem('theme', 'dark')
    const { result } = renderHook(() => useTheme())
    act(() => result.current.setTheme('system'))
    expect(result.current.theme).toBe('system')
    expect(result.current.resolvedTheme).toBe('light')
    expect(localStorage.getItem('theme')).toBeNull()
    expect(isDark()).toBe(false)
  })

  it('21. toggleTheme from system with an OS dark preference goes to light', () => {
    mockMatchMedia(true)
    const { result } = renderHook(() => useTheme())
    act(() => result.current.toggleTheme())
    expect(result.current.theme).toBe('light')
    expect(localStorage.getItem('theme')).toBe('light')
    expect(isDark()).toBe(false)
  })

  it('22. a stored "light" is used as-is even with an OS dark preference', () => {
    mockMatchMedia(true)
    localStorage.setItem('theme', 'light')
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('light')
    expect(result.current.resolvedTheme).toBe('light')
    expect(isDark()).toBe(false)
  })

  it('invalid stored values fall back to system', () => {
    localStorage.setItem('theme', 'purple')
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('system')
  })

  it('23. while theme is "dark", an OS change to light changes nothing', () => {
    const media = mockMatchMedia(false)
    localStorage.setItem('theme', 'dark')
    const { result } = renderHook(() => useTheme())
    act(() => media.fire(true))
    act(() => media.fire(false))
    expect(result.current.resolvedTheme).toBe('dark')
    expect(isDark()).toBe(true)
  })

  it('23. the system listener is removed when theme becomes explicit', () => {
    const media = mockMatchMedia(false)
    const { result } = renderHook(() => useTheme())
    expect(media.listeners.size).toBe(1)
    act(() => result.current.setTheme('dark'))
    expect(media.listeners.size).toBe(0)
  })

  it('24. setTheme with an invalid value keeps an explicit state and storage', () => {
    localStorage.setItem('theme', 'dark')
    const { result } = renderHook(() => useTheme())
    act(() => result.current.setTheme('purple'))
    expect(result.current.theme).toBe('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
    expect(isDark()).toBe(true)
  })

  it('treats a throwing localStorage.getItem as "system"', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('SecurityError')
    })
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('system')
  })

  it('still updates state when storage writes throw', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('QuotaExceededError')
    })
    const { result } = renderHook(() => useTheme())
    act(() => result.current.setTheme('dark'))
    expect(result.current.theme).toBe('dark')
    expect(isDark()).toBe(true)
    act(() => result.current.setTheme('system'))
    expect(result.current.theme).toBe('system')
    expect(isDark()).toBe(false)
  })

  it('carries the keep-in-sync comment for the inline script', async () => {
    const { readFileSync } = await import('node:fs')
    const { join } = await import('node:path')
    const { cwd } = await import('node:process')
    const head = readFileSync(join(cwd(), 'src/hooks/useTheme.js'), 'utf8').split(/\r?\n/).slice(0, 5).join('\n')
    expect(head).toMatch(/index\.html/)
    expect(head).toMatch(/sync/i)
  })
})
