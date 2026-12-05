import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { nextHideState, PIN_IDLE_MS, PIN_MAX_MS, SCROLLED_AT } from '../lib/navigation.js'

/**
 * Hide the bar on scroll down, show it on scroll up.
 * - `disabled` (menu open, keyboard focus in the header) keeps it shown.
 * - `pin()` keeps it shown until scrolling has been idle for PIN_IDLE_MS (max PIN_MAX_MS).
 *   Any click on an in-page anchor pins automatically, so an anchor jump never hides the
 *   bar and leaves a gap above the target heading.
 * - The bar also pins on `hashchange` (Back/Forward between hashes), and on mount plus once
 *   on `load` (if the document is still loading) when the URL already has a hash.
 */
function useHideOnScroll({ disabled = false } = {}) {
  const { scrollY } = useScroll()
  const [state, setState] = useState(() => {
    const y = scrollY.get()
    return { hidden: false, anchorY: y, scrolled: y > SCROLLED_AT }
  })

  const scrollYRef = useRef(scrollY)
  const pinnedRef = useRef(false)
  const idleTimer = useRef(null)
  const capTimer = useRef(null)

  useEffect(() => {
    scrollYRef.current = scrollY
  }, [scrollY])

  const clearTimers = useCallback(() => {
    clearTimeout(idleTimer.current)
    clearTimeout(capTimer.current)
    idleTimer.current = null
    capTimer.current = null
  }, [])

  const unpin = useCallback(() => {
    pinnedRef.current = false
    clearTimers()
    const y = scrollYRef.current.get()
    setState((s) => (s.anchorY === y ? s : { ...s, anchorY: y }))
  }, [clearTimers])

  const restartIdle = useCallback(() => {
    clearTimeout(idleTimer.current)
    idleTimer.current = setTimeout(unpin, PIN_IDLE_MS)
  }, [unpin])

  // Ref/timer part of pin(), with no state update (safe to call in an effect body).
  const startPin = useCallback(() => {
    pinnedRef.current = true
    clearTimers()
    restartIdle()
    capTimer.current = setTimeout(unpin, PIN_MAX_MS)
  }, [clearTimers, restartIdle, unpin])

  const pin = useCallback(() => {
    startPin()
    setState((s) => (s.hidden ? { ...s, hidden: false } : s))
  }, [startPin])

  useMotionValueEvent(scrollY, 'change', (latest) => {
    const pinned = pinnedRef.current
    if (pinned) restartIdle()
    const hold = disabled || pinned
    setState((s) => {
      const scrolled = latest > SCROLLED_AT
      const next = hold ? { hidden: false, anchorY: latest } : nextHideState(s, latest)
      if (next.hidden === s.hidden && next.anchorY === s.anchorY && scrolled === s.scrolled) return s
      return { ...next, scrolled }
    })
  })

  // Show immediately when disabled turns on, not only at the next scroll event
  // (state adjusted during render, React's recommended pattern over an effect).
  const [prevDisabled, setPrevDisabled] = useState(disabled)
  if (prevDisabled !== disabled) {
    setPrevDisabled(disabled)
    if (disabled && state.hidden) setState((s) => ({ ...s, hidden: false }))
  }

  useEffect(() => {
    const onClick = (event) => {
      const anchor = event.target?.closest?.('a[href^="#"]')
      if (anchor && anchor.getAttribute('href').length > 1) pin()
    }
    const onHashChange = () => pin()
    const onLoad = () => pin()

    document.addEventListener('click', onClick)
    window.addEventListener('hashchange', onHashChange)

    // A page opened (or reloaded) at /#section: the browser scrolls to the target after mount,
    // possibly later than PIN_IDLE_MS, so pin now and once more on `load`. `hidden` is
    // already false on mount, so only the ref/timer part of pin() is needed here.
    if (window.location.hash.length > 1) {
      startPin()
      if (document.readyState !== 'complete') window.addEventListener('load', onLoad, { once: true })
    }

    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('hashchange', onHashChange)
      window.removeEventListener('load', onLoad)
      pinnedRef.current = false
      clearTimers()
    }
  }, [pin, startPin, clearTimers])

  return { hidden: state.hidden, scrolled: state.scrolled, pin }
}

export default useHideOnScroll
