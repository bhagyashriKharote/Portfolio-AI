// docs/specs/about-section.md AC 33-38 (bug 4): the bar pins on hash navigation (motion mocked).
// The hash is set with history.replaceState, so jsdom fires no hashchange and schedules no
// navigation timers of its own; events are dispatched by hand.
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
const fire = (type) => act(() => window.dispatchEvent(new Event(type)))
const advance = (ms) => act(() => vi.advanceTimersByTime(ms))
const setHash = (url) => window.history.replaceState(null, '', url)
const stubReadyState = (value) =>
  Object.defineProperty(document, 'readyState', { configurable: true, get: () => value })
const callsOf = (spy, type) => spy.mock.calls.filter(([t]) => t === type)

beforeEach(() => {
  h.y = 0
  h.cb = null
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
  setHash('/')
  delete document.readyState
})

describe('useHideOnScroll: pin on hash navigation (bug 4)', () => {
  it('33. hashchange pins; after PIN_IDLE_MS idle the anchor resets to the arrival point', () => {
    const { result } = renderHook(() => useHideOnScroll())
    fire('hashchange')
    scrollTo(600)
    expect(result.current.hidden).toBe(false)
    advance(PIN_IDLE_MS)
    scrollTo(700)
    expect(result.current.hidden).toBe(true)
  })

  it('33. hashchange also shows an already hidden bar', () => {
    const { result } = renderHook(() => useHideOnScroll())
    scrollTo(300)
    expect(result.current.hidden).toBe(true)
    fire('hashchange')
    expect(result.current.hidden).toBe(false)
  })

  it('34. mounting with a hash pins; idle ends it', () => {
    setHash('/#about')
    const { result } = renderHook(() => useHideOnScroll())
    scrollTo(600)
    expect(result.current.hidden).toBe(false)
    advance(PIN_IDLE_MS)
    scrollTo(700)
    expect(result.current.hidden).toBe(true)
  })

  it('34. mounting with a hash at y=500 starts { hidden: false, scrolled: true }', () => {
    setHash('/#about')
    h.y = 500
    const { result } = renderHook(() => useHideOnScroll())
    expect(result.current).toMatchObject({ hidden: false, scrolled: true })
  })

  it('35. no pin on mount without a hash or with "#" alone', () => {
    for (const url of ['/', '/#']) {
      setHash(url)
      h.y = 0
      const { result, unmount } = renderHook(() => useHideOnScroll())
      expect(window.location.hash.length, url).toBeLessThanOrEqual(1)
      scrollTo(600)
      expect(result.current.hidden, url).toBe(true)
      unmount()
    }
  })

  it('36. while the document is loading, load pins exactly once more', () => {
    setHash('/#about')
    stubReadyState('loading')
    const { result } = renderHook(() => useHideOnScroll())

    advance(PIN_MAX_MS) // mount pin ends
    scrollTo(300)
    expect(result.current.hidden).toBe(true)

    fire('load')
    expect(result.current.hidden).toBe(false)

    advance(PIN_MAX_MS)
    scrollTo(600)
    expect(result.current.hidden).toBe(true)

    fire('load') // listener was { once: true }
    expect(result.current.hidden).toBe(true)
  })

  it('37. no load listener when the document is complete, or when there is no hash', () => {
    for (const { url, state } of [
      { url: '/#about', state: 'complete' },
      { url: '/', state: 'loading' },
    ]) {
      setHash(url)
      stubReadyState(state)
      h.y = 0
      const addSpy = vi.spyOn(window, 'addEventListener')
      const { result, unmount } = renderHook(() => useHideOnScroll())
      expect(callsOf(addSpy, 'load'), `${url} ${state}`).toHaveLength(0)

      advance(PIN_MAX_MS) // end any mount pin
      scrollTo(600)
      expect(result.current.hidden, `${url} ${state}`).toBe(true)
      fire('load')
      expect(result.current.hidden, `${url} ${state}`).toBe(true)

      unmount()
      addSpy.mockRestore()
    }
  })

  it('38. unmount removes the same hashchange/load handlers and leaves no timers', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    setHash('/#about')
    stubReadyState('loading')
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')

    const { unmount } = renderHook(() => useHideOnScroll())
    const hashAdds = callsOf(addSpy, 'hashchange')
    const loadAdds = callsOf(addSpy, 'load')
    expect(hashAdds).toHaveLength(1)
    expect(loadAdds).toHaveLength(1)
    expect(vi.getTimerCount()).toBeGreaterThan(0) // mount pin running

    unmount()
    const hashRemoves = callsOf(removeSpy, 'hashchange').map(([, fn]) => fn)
    const loadRemoves = callsOf(removeSpy, 'load').map(([, fn]) => fn)
    expect(hashRemoves).toContain(hashAdds[0][1])
    expect(loadRemoves).toContain(loadAdds[0][1])
    expect(vi.getTimerCount()).toBe(0)

    fire('hashchange')
    fire('load')
    advance(PIN_MAX_MS + 100)
    expect(vi.getTimerCount()).toBe(0)
    expect(errorSpy).not.toHaveBeenCalled()
    expect(warnSpy).not.toHaveBeenCalled()
  })

  it('38. without a hash, unmount still removes the hashchange handler and leaves no timers', () => {
    const addSpy = vi.spyOn(window, 'addEventListener')
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderHook(() => useHideOnScroll())
    fire('hashchange') // start a pin so timers exist
    expect(vi.getTimerCount()).toBeGreaterThan(0)
    unmount()
    const added = callsOf(addSpy, 'hashchange')[0][1]
    expect(callsOf(removeSpy, 'hashchange').map(([, fn]) => fn)).toContain(added)
    expect(vi.getTimerCount()).toBe(0)
    fire('hashchange')
    advance(PIN_MAX_MS + 100)
    expect(vi.getTimerCount()).toBe(0)
  })
})
