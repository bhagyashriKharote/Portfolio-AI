import { useEffect, useLayoutEffect, useRef } from 'react'
import { flushSync } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { navLabels } from '../../data/navigation.js'
import { menuPanel, menuScrim } from '../../lib/motion.js'
import Button from '../ui/Button.jsx'
import SocialLinks from '../ui/SocialLinks.jsx'

const WIDE_QUERY = '(min-width: 48rem)'
const INERT_IDS = ['main', 'site-footer']

/**
 * Drop-down menu panel below the bar (< md only). While open it locks page scroll,
 * makes #main and #site-footer inert, moves focus to the first link, and closes on
 * Escape, a scrim click, a link click or when the viewport grows to md.
 */
function MobileMenu({ open, onClose, links, cta, activeId = null, socials, labels = navLabels }) {
  const panelRef = useRef(null)

  // This deliberately reaches into the DOM outside the component: `inert` on the page
  // content keeps focus inside the header and panel without a hand-written focus trap.
  useLayoutEffect(() => {
    if (!open) return undefined
    const root = document.documentElement
    const previousOverflow = root.style.overflow
    root.style.overflow = 'hidden'
    const targets = INERT_IDS.map((id) => document.getElementById(id)).filter(Boolean)
    for (const el of targets) el.setAttribute('inert', '')
    return () => {
      root.style.overflow = previousOverflow
      for (const el of targets) el.removeAttribute('inert')
    }
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    panelRef.current?.querySelector('a')?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose('escape')
    }
    document.addEventListener('keydown', onKeyDown)

    let mql = null
    const onChange = (event) => {
      if (event.matches) onClose('resize')
    }
    if (typeof window.matchMedia === 'function') {
      mql = window.matchMedia(WIDE_QUERY)
      if (typeof mql?.addEventListener === 'function') mql.addEventListener('change', onChange)
      else mql?.addListener?.(onChange)
    }

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      if (typeof mql?.removeEventListener === 'function') mql.removeEventListener('change', onChange)
      else mql?.removeListener?.(onChange)
    }
  }, [open, onClose])

  // flushSync runs the layout-effect cleanup (overflow + inert removal) before the
  // browser performs the default anchor scroll. Never preventDefault here.
  const handleLink = () => {
    flushSync(() => onClose('link'))
  }

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            data-testid="mobile-menu-scrim"
            aria-hidden="true"
            onClick={() => onClose('scrim')}
            variants={menuScrim}
            initial="hidden"
            animate="show"
            exit="exit"
            className="fixed inset-x-0 top-[var(--nav-height)] bottom-0 z-40 bg-primary-950/40 md:hidden"
          />
          <motion.div
            key="panel"
            id="mobile-menu"
            ref={panelRef}
            variants={menuPanel}
            initial="hidden"
            animate="show"
            exit="exit"
            className="fixed inset-x-0 top-[var(--nav-height)] z-40 max-h-[calc(100svh-var(--nav-height))] overflow-y-auto rounded-b-2xl border-b border-border bg-surface px-5 pt-2 pb-6 shadow-lifted sm:px-8 md:hidden"
          >
            <nav aria-label={labels.menuNav}>
              <ul className="divide-y divide-border">
                {links.map((item) => {
                  const active = item.id === activeId
                  return (
                    <li key={item.id}>
                      <a
                        href={item.href}
                        aria-current={active ? 'location' : undefined}
                        onClick={handleLink}
                        className="flex h-14 items-center justify-between font-display text-lg font-medium tracking-[-0.01em] text-fg"
                      >
                        {item.label}
                        {active && (
                          <span
                            data-testid="menu-active-marker"
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-primary-600 dark:bg-primary-400"
                          />
                        )}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>
            {cta && (
              <Button
                href={cta.href}
                size="lg"
                onClick={handleLink}
                aria-current={cta.id === activeId ? 'location' : undefined}
                className="mt-5 w-full"
              >
                {cta.label}
              </Button>
            )}
            <div className="mt-6 border-t border-border pt-4">
              <SocialLinks items={socials} label={labels.menuSocials} className="-ml-3" />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}

export default MobileMenu
