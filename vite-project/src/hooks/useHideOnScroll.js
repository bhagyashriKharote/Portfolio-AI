import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { nextHideState, PIN_IDLE_MS, PIN_MAX_MS, SCROLLED_AT } from '../lib/navigation.js'

/**
 * Hide the bar on scroll down, show it on scroll up.
 * - `disabled` (menu open, keyboard focus in the header) keeps it shown.
 * - `pin()` keeps it shown until scrolling has been idle for PIN_IDLE_MS (max PIN_MAX_MS).
 *   Any click on an in-page anchor pins automatically, so an anchor jump never hides the
 *   bar and leaves a gap above the target heading.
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

  const pin = useCallback(() => {
    pinnedRef.current = true
    clearTimers()
    restartIdle()
    capTimer.current = setTimeout(unpin, PIN_MAX_MS)
    setState((s) => (s.hidden ? { ...s, hidden: false } : s))
  }, [clearTimers, restartIdle, unpin])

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
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('click', onClick)
      pinnedRef.current = false
      clearTimers()
    }
  }, [pin, clearTimers])

  return { hidden: state.hidden, scrolled: state.scrolled, pin }
}

export default useHideOnScroll
