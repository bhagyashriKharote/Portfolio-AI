// docs/specs/navbar-footer.md AC 12-16: scroll-spy hook.
import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import useActiveSection from './useActiveSection.js'

// Records every observer so tests can read options / observed elements and fire callbacks.
let observers = []
class CapturingObserver {
  constructor(callback, options) {
    this.callback = callback
    this.options = options
    this.observed = []
    this.disconnect = vi.fn()
    observers.push(this)
  }
  observe(el) {
    this.observed.push(el)
  }
  unobserve() {}
  takeRecords() {
    return []
  }
}

const entry = (id, isIntersecting) => ({ target: document.getElementById(id), isIntersecting })
const fire = (observer, entries) => act(() => observer.callback(entries, observer))

const setDims = ({ scrollHeight, innerHeight, scrollY }) => {
  Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: scrollHeight })
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: innerHeight })
  Object.defineProperty(window, 'scrollY', { configurable: true, value: scrollY })
}

const IDS = ['home', 'about', 'projects']

beforeEach(() => {
  observers = []
  for (const id of IDS) {
    const el = document.createElement('section')
    el.id = id
    document.body.appendChild(el)
  }
  vi.stubGlobal('IntersectionObserver', CapturingObserver)
})

afterEach(() => {
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  // Undo the dimension overrides so other tests see jsdom defaults.
  delete document.documentElement.scrollHeight
  delete window.scrollY
  Object.defineProperty(window, 'innerHeight', { configurable: true, writable: true, value: 768 })
})

describe('useActiveSection', () => {
  it('12. starts at the first id, follows the first intersecting id, keeps the last value when none intersect', () => {
    const { result } = renderHook(() => useActiveSection(IDS))
    expect(result.current).toBe('home')
    const [obs] = observers

    fire(obs, [entry('home', false), entry('about', true)])
    expect(result.current).toBe('about')

    fire(obs, [entry('home', true), entry('about', true)])
    expect(result.current).toBe('home')

    fire(obs, [entry('home', false), entry('about', false)])
    expect(result.current).toBe('home')

    fire(obs, [entry('projects', true)])
    expect(result.current).toBe('projects')
    fire(obs, [entry('projects', false)])
    expect(result.current).toBe('projects')
  })

  it('13. creates one observer with the band rootMargin, observes existing elements and skips missing ids', () => {
    const ids = ['home', 'missing', 'about', 'projects']
    expect(() => renderHook(() => useActiveSection(ids))).not.toThrow()
    expect(observers).toHaveLength(1)
    const [obs] = observers
    expect(obs.options).toMatchObject({ rootMargin: '-64px 0px -55% 0px', threshold: 0 })
    expect(obs.observed.map((el) => el.id)).toEqual(['home', 'about', 'projects'])
  })

  it('14. a scroll event at the page bottom selects the last id; not when the page cannot scroll', () => {
    const { result } = renderHook(() => useActiveSection(IDS))
    expect(result.current).toBe('home')

    setDims({ scrollHeight: 800, innerHeight: 800, scrollY: 0 })
    act(() => window.dispatchEvent(new Event('scroll')))
    expect(result.current).toBe('home')

    setDims({ scrollHeight: 3000, innerHeight: 800, scrollY: 1000 })
    act(() => window.dispatchEvent(new Event('scroll')))
    expect(result.current).toBe('home')

    setDims({ scrollHeight: 3000, innerHeight: 800, scrollY: 2200 })
    act(() => window.dispatchEvent(new Event('scroll')))
    expect(result.current).toBe('projects')
  })

  it('15. without IntersectionObserver it returns ids[0]; with no ids it returns null', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    let hook
    expect(() => {
      hook = renderHook(() => useActiveSection(IDS))
    }).not.toThrow()
    expect(hook.result.current).toBe('home')

    vi.stubGlobal('IntersectionObserver', CapturingObserver)
    const empty = renderHook(() => useActiveSection([]))
    expect(empty.result.current).toBeNull()
  })

  it('16. unmount disconnects the observer and removes the scroll listener', () => {
    const removeSpy = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderHook(() => useActiveSection(IDS))
    const [obs] = observers
    unmount()
    expect(obs.disconnect).toHaveBeenCalled()
    expect(removeSpy.mock.calls.some(([type]) => type === 'scroll')).toBe(true)
  })
})
