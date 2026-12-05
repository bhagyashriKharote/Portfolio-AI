// Theme state: 'light' | 'dark' | 'system', persisted in localStorage.
// KEEP IN SYNC: the inline no-flash script in index.html copies this logic
// (same storage key, same "dark unless stored 'light'" rule). Change both together.
import { useCallback, useEffect, useState } from 'react'

export const THEME_STORAGE_KEY = 'theme'

const DARK_QUERY = '(prefers-color-scheme: dark)'
const VALID = ['light', 'dark', 'system']

function readStoredTheme() {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY)
    return stored === 'light' || stored === 'dark' ? stored : 'system'
  } catch {
    return 'system'
  }
}

function systemPrefersDark() {
  try {
    return Boolean(window.matchMedia?.(DARK_QUERY)?.matches)
  } catch {
    return false
  }
}

export function useTheme() {
  const [theme, setThemeState] = useState(readStoredTheme)
  const [systemDark, setSystemDark] = useState(systemPrefersDark)

  const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark')
  }, [resolvedTheme])

  useEffect(() => {
    if (theme !== 'system' || typeof window.matchMedia !== 'function') return undefined
    const mql = window.matchMedia(DARK_QUERY)
    const onChange = (event) => setSystemDark(Boolean(event.matches))
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [theme])

  const setTheme = useCallback((next) => {
    if (!VALID.includes(next)) return
    try {
      if (next === 'system') {
        window.localStorage.removeItem(THEME_STORAGE_KEY)
      } else {
        window.localStorage.setItem(THEME_STORAGE_KEY, next)
      }
    } catch {
      // Storage unavailable (private mode, quota): keep the in-memory choice.
    }
    if (next === 'system') setSystemDark(systemPrefersDark())
    setThemeState(next)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
  }, [resolvedTheme, setTheme])

  return { theme, resolvedTheme, setTheme, toggleTheme }
}

export default useTheme
