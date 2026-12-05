import { useCallback, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { FiMenu, FiX } from 'react-icons/fi'
import defaultProfile from '../../data/profile.js'
import defaultSocials from '../../data/socials.js'
import { navLabels } from '../../data/navigation.js'
import useActiveSection from '../../hooks/useActiveSection.js'
import useHideOnScroll from '../../hooks/useHideOnScroll.js'
import { indicatorTransition, navReveal } from '../../lib/motion.js'
import Button from '../ui/Button.jsx'
import SocialLinks from '../ui/SocialLinks.jsx'
import ThemeToggle from '../ui/ThemeToggle.jsx'
import MobileMenu from './MobileMenu.jsx'

/**
 * Fixed top bar in the Fiori shell-bar idiom: monogram tile, tab-style links with a
 * sliding underline, socials (lg+), theme toggle, Contact button and a mobile menu.
 */
function Navbar({ items, profile = defaultProfile, socials = defaultSocials, labels = navLabels }) {
  const links = items.filter((item) => !item.cta)
  const cta = items.find((item) => item.cta)

  const idKey = items.map((item) => item.id).join(',')
  const ids = useMemo(() => (idKey ? idKey.split(',') : []), [idKey])
  const activeId = useActiveSection(ids)

  const [open, setOpen] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)
  const toggleRef = useRef(null)
  const pointerDownRef = useRef(false)

  const { hidden, scrolled } = useHideOnScroll({ disabled: open || focusWithin })

  const closeMenu = useCallback((reason) => {
    setOpen(false)
    if (reason === 'escape' || reason === 'scrim') toggleRef.current?.focus()
  }, [setOpen])

  const isHidden = hidden && !open
  const solid = scrolled || open

  return (
    <>
      <motion.header
        data-hidden={String(isHidden)}
        data-scrolled={String(solid)}
        variants={navReveal}
        initial={false}
        animate={isHidden ? 'hidden' : 'visible'}
        // Keyboard focus keeps the bar shown; pointer focus (a mouse click on a link) does not.
        onPointerDown={() => {
          pointerDownRef.current = true
        }}
        onFocus={() => {
          setFocusWithin(!pointerDownRef.current)
          pointerDownRef.current = false
        }}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocusWithin(false)
        }}
        className={`fixed inset-x-0 top-0 z-50 h-[var(--nav-height)] border-b transition-colors duration-300 ${
          solid ? 'border-border bg-surface/85 backdrop-blur-md' : 'border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-full max-w-6xl items-center gap-2 px-5 sm:px-8 lg:px-8">
          <a
            href="#home"
            aria-label={`${profile.name}, ${labels.brandSuffix}`}
            className="group mr-auto -ml-1 grid size-11 place-items-center rounded-xl"
          >
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-[0.625rem] bg-primary-600 font-display text-sm font-semibold tracking-[-0.02em] text-white transition-colors duration-150 group-hover:bg-primary-700"
            >
              {profile.initials}
            </span>
          </a>

          <nav aria-label={labels.primaryNav} className="hidden md:block">
            <ul className="flex items-center gap-1">
              {links.map((item) => {
                const active = item.id === activeId
                return (
                  <li key={item.id}>
                    <a
                      href={item.href}
                      aria-current={active ? 'location' : undefined}
                      className={`relative inline-flex h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150 ${
                        active ? 'text-fg' : 'text-fg-muted hover:text-fg'
                      }`}
                    >
                      {item.label}
                      {active && (
                        // Sits on the bar's bottom border: (63px content box - 44px link) / 2 + 1px border.
                        <motion.span
                          data-testid="nav-indicator"
                          layoutId="nav-active"
                          transition={indicatorTransition}
                          aria-hidden="true"
                          className="absolute inset-x-3 -bottom-[10.5px] h-0.5 rounded-full bg-primary-600 dark:bg-primary-400"
                        />
                      )}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="hidden items-center lg:flex">
            <span aria-hidden="true" className="mx-2 h-6 w-px bg-border" />
            <SocialLinks items={socials} label={labels.headerSocials} />
          </div>

          <ThemeToggle labels={labels} />

          {cta && (
            <Button
              href={cta.href}
              size="md"
              aria-current={activeId === cta.id ? 'location' : undefined}
              className="ml-2 hidden md:inline-flex"
            >
              {cta.label}
            </Button>
          )}

          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? labels.closeMenu : labels.openMenu}
            onClick={() => setOpen((o) => !o)}
            className="-mr-1 inline-grid size-11 place-items-center rounded-full text-fg transition-colors duration-150 hover:bg-primary-600/10 md:hidden dark:hover:bg-primary-400/10"
          >
            {open ? (
              <FiX aria-hidden="true" focusable="false" className="size-6" />
            ) : (
              <FiMenu aria-hidden="true" focusable="false" className="size-6" />
            )}
          </button>
        </div>
      </motion.header>

      <MobileMenu
        open={open}
        onClose={closeMenu}
        links={links}
        cta={cta}
        activeId={activeId}
        socials={socials}
        labels={labels}
      />
    </>
  )
}

export default Navbar
