// docs/specs/navbar-footer.md AC 17-23: hide-on-scroll + pin hook (motion mocked).
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { PIN_IDLE_MS, PIN_MAX_MS } from '../lib/navigation.js'
import useHideOnScroll from './useHideOnScroll.js'

const h = vi.hoisted(() => ({ y: 0, cb: null }))
vi.mock('motion/react', async (orig) => ({
  ...(await orig()),
  useScroll: () => ({ scrollY: { get: () => h.y } }),
  useMotionValueEvent: (_mv, _event, cb) => {
    h.cb = cb
  },
}))

const scrollTo = (y) =>
  act(() => {
    h.y = y
    h.cb(y)
  })

// Appends an element, clicks it with navigation suppressed, and removes it again.
const clickEl = (html) => {
  const wrap = document.createElement('div')
  wrap.innerHTML = html
  const el = wrap.firstElementChild
  el.addEventListener('click', (e) => e.preventDefault())
  document.body.appendChild(el)
  act(() => el.click())
  el.remove()
}

beforeEach(() => {
  h.y = 0
  h.cb = null
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  document.body.innerHTML = ''
})

describe('useHideOnScroll', () => {
  it('17. initial state at y=0 and at y=500', () => {
    const { result } = renderHook(() => useHideOnScroll())
    expect(result.current).toMatchObject({ hidden: false, scrolled: false })
    expect(typeof result.current.pin).toBe('function')

    h.y = 500
    const second = renderHook(() => useHideOnScroll())
    expect(second.result.current).toMatchObject({ hidden: false, scrolled: true })
  })

  it('18. hides on scroll down, shows on scroll up and near the top, accumulates small steps', () => {
    const { result } = renderHook(() => useHideOnScroll())
    scrollTo(300)
    expect(result.current.hidden).toBe(true)
    scrollTo(290)
    expect(result.current.hidden).toBe(false)
    scrollTo(600)
    expect(result.current.hidden).toBe(true)
    scrollTo(64)
    expect(result.current.hidden).toBe(false)

    // Slow 3px steps from 300 upward-anchored state
    scrollTo(310)
    scrollTo(300) // scroll up 10 -> shown, anchor 300
    expect(result.current.hidden).toBe(false)
    scrollTo(303)
    expect(result.current.hidden).toBe(false)
    scrollTo(306)
    expect(result.current.hidden).toBe(false)
    scrollTo(309)
    expect(result.current.hidden).toBe(true)
  })

  it('19. scrolled is true above 8px only', () => {
    const { result } = renderHook(() => useHideOnScroll())
    scrollTo(9)
    expect(result.current.scrolled).toBe(true)
    scrollTo(8)
    expect(result.current.scrolled).toBe(false)
  })

  it('20. disabled never hides, and turning disabled on shows a hidden bar without a scroll', () => {
    const disabled = renderHook(() => useHideOnScroll({ disabled: true }))
    scrollTo(300)
    expect(disabled.result.current.hidden).toBe(false)
    scrollTo(600)
    expect(disabled.result.current.hidden).toBe(false)
    disabled.unmount()

    h.y = 0
    const { result, rerender } = renderHook((props) => useHideOnScroll(props), {
      initialProps: { disabled: false },
    })
    scrollTo(300)
    expect(result.current.hidden).toBe(true)
    rerender({ disabled: true })
    expect(result.current.hidden).toBe(false)
  })

  it('21. pin keeps the bar shown while scrolling, ends after idle, resets the anchor, and is capped', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useHideOnScroll())
    scrollTo(300)
    expect(result.current.hidden).toBe(true)

    act(() => result.current.pin())
    expect(result.current.hidden).toBe(false)

    for (let y = 400; y <= 900; y += 100) {
      act(() => vi.advanceTimersByTime(100))
      scrollTo(y)
      expect(result.current.hidden).toBe(false)
    }

    act(() => vi.advanceTimersByTime(PIN_IDLE_MS))
    scrollTo(905)
    expect(result.current.hidden).toBe(false)
    scrollTo(908)
    expect(result.current.hidden).toBe(true)

    // Cap: continuous scrolling every 100ms cannot hold the pin past PIN_MAX_MS.
    act(() => result.current.pin())
    let y = 1000
    const steps = PIN_MAX_MS / 100 // 20
    for (let i = 1; i < steps; i++) {
      act(() => vi.advanceTimersByTime(100))
      y += 50
      scrollTo(y)
      expect(result.current.hidden, `t=${i * 100}ms`).toBe(false)
    }
    act(() => vi.advanceTimersByTime(100)) // t = 2000ms: cap fires
    y += 50
    scrollTo(y)
    act(() => vi.advanceTimersByTime(100))
    y += 50
    scrollTo(y)
    expect(result.current.hidden).toBe(true)
  })

  it('22. a click on an in-page anchor pins; "#", external links and buttons do not', () => {
    vi.useFakeTimers()

    const pinned = renderHook(() => useHideOnScroll())
    clickEl('<a href="#about">About</a>')
    scrollTo(300)
    expect(pinned.result.current.hidden).toBe(false)
    pinned.unmount()

    for (const html of [
      '<a href="#">Top</a>',
      '<a href="https://example.com">Ext</a>',
      '<button type="button">Btn</button>',
    ]) {
      h.y = 0
      const { result, unmount } = renderHook(() => useHideOnScroll())
      clickEl(html)
      scrollTo(300)
      expect(result.current.hidden, html).toBe(true)
      unmount()
    }
  })

  it('23. after unmount, anchor clicks and timers produce no errors and no timers remain', () => {
    vi.useFakeTimers()
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const { result, unmount } = renderHook(() => useHideOnScroll())
    act(() => result.current.pin()) // leave pin timers running
    expect(vi.getTimerCount()).toBeGreaterThan(0)
    unmount()
    expect(vi.getTimerCount()).toBe(0)

    // Click is preventDefault-ed so jsdom schedules no hash-navigation timer of its own.
    clickEl('<a href="#about">About</a>')
    act(() => vi.advanceTimersByTime(PIN_MAX_MS + 100))
    expect(vi.getTimerCount()).toBe(0)
    expect(errorSpy).not.toHaveBeenCalled()
    expect(warnSpy).not.toHaveBeenCalled()
  })
})
