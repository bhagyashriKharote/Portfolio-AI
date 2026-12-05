import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { THEME_STORAGE_KEY, useTheme } from './useTheme.js'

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
    mql,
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

describe('useTheme', () => {
  it('uses the storage key shared with the inline script', () => {
    expect(THEME_STORAGE_KEY).toBe('theme')
  })

  it('defaults to system and resolves to light with the stub', () => {
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('system')
    expect(result.current.resolvedTheme).toBe('light')
    expect(isDark()).toBe(false)
  })

  it('setTheme applies the class and persists', () => {
    const { result } = renderHook(() => useTheme())
    act(() => result.current.setTheme('dark'))
    expect(result.current.theme).toBe('dark')
    expect(result.current.resolvedTheme).toBe('dark')
    expect(isDark()).toBe(true)
    expect(localStorage.getItem('theme')).toBe('dark')

    act(() => result.current.setTheme('light'))
    expect(isDark()).toBe(false)
    expect(localStorage.getItem('theme')).toBe('light')

    act(() => result.current.setTheme('system'))
    expect(localStorage.getItem('theme')).toBeNull()
  })

  it('toggleTheme flips to an explicit choice and persists', () => {
    const { result } = renderHook(() => useTheme())
    act(() => result.current.toggleTheme())
    expect(result.current.theme).toBe('dark')
    expect(localStorage.getItem('theme')).toBe('dark')
    act(() => result.current.toggleTheme())
    expect(result.current.theme).toBe('light')
    expect(localStorage.getItem('theme')).toBe('light')
  })

  it('starts from a stored theme', () => {
    localStorage.setItem('theme', 'dark')
    const { result } = renderHook(() => useTheme())
    expect(result.current.theme).toBe('dark')
    expect(isDark()).toBe(true)
  })

  it('ignores invalid values', () => {
    const { result } = renderHook(() => useTheme())
    act(() => result.current.setTheme('purple'))
    expect(result.current.theme).toBe('system')
    expect(localStorage.getItem('theme')).toBeNull()
  })

  it('follows OS changes only while on system, and unsubscribes on unmount', () => {
    const media = mockMatchMedia(false)
    const { result, unmount } = renderHook(() => useTheme())

    act(() => media.fire(true))
    expect(result.current.resolvedTheme).toBe('dark')
    expect(isDark()).toBe(true)

    act(() => result.current.setTheme('light'))
    act(() => media.fire(false))
    act(() => media.fire(true))
    expect(result.current.resolvedTheme).toBe('light')
    expect(isDark()).toBe(false)

    act(() => result.current.setTheme('system'))
    expect(media.listeners.size).toBe(1)
    unmount()
    expect(media.listeners.size).toBe(0)
  })
})
