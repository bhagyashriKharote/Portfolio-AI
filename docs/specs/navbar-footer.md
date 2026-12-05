# Spec: Navbar (Progress item 4.1) and Footer (4.2)

Source plan: `docs/plans/navbar-footer.md`. Builds on `docs/specs/foundation.md` (tokens, `useTheme`, `motion.js`, `--nav-height`, `[id] { scroll-margin-top }`) and `docs/specs/hero-section.md` (`Button`, `SocialLinks`, `section#home`). Where this spec and the plan differ, this spec wins.

User decisions (these override the plan where they differ):
1. **Theme switch:** a two-state light/dark icon button (sun/moon) that calls `toggleTheme()`. A first visit still follows the OS, because `useTheme` starts at `'system'`.
2. **Links:** a "Home" text link is kept. With every section built there are 6 nav items (Home, About, Skills, Experience, Projects, Contact), plus the initials monogram, which also links to `#home`. Only items whose section is rendered are shown. Today that is only Home.
3. **Footer:** the short footer: socials, `© <current year> <name>`, a back-to-top link, and the line "Built with React & Tailwind". It does not repeat the nav links.
4. **Contact** is a highlighted primary button at the right end of the bar. It is rendered only once a `#contact` section is registered, through the same filter as the other links, so it switches on without touching the Navbar.

Plan risk resolved here: **the hidden bar after an anchor jump.** Following an in-page link scrolls the page down, which the hide-on-scroll logic reads as "user scrolled down", so it hides the bar and leaves a 64px gap above the target heading (the gap is the `scroll-margin-top`). Fix: the bar is **pinned** (kept visible, hiding suspended) from any click on an in-page anchor until the resulting scroll settles. See §6.3.

Approved edits to existing files: `src/App.jsx`, plus **additions at the end of** `src/lib/motion.js`. Everything else is a new file. `App.test.jsx`, `App.motion.test.jsx` and `motion.test.js` are **not** edited, and they must still pass unchanged.

---

## 1. Summary

- **Navbar** (`<header>`, landmark `banner`): fixed to the top of the viewport, `var(--nav-height)` (64px) tall, above all content. It is transparent over the top of the Hero and turns into a blurred surface bar once the page scrolls. It hides on scroll down and shows on scroll up. It holds, left to right: the monogram (to `#home`), the primary nav links with a sliding active indicator, the socials (desktop only), the theme toggle, the Contact button (when `#contact` exists), and the hamburger (mobile only). Below 768px the links, the Contact button and the socials move into a drop-down menu panel.
- **SkipLink**: the first focusable element on the page, "Skip to content", targets `#main`.
- **Footer** (`<footer id="site-footer">`, landmark `contentinfo`): after `<main>`. Copyright, built-with line, socials, back-to-top link (`#home`).
- **Section registry**: `src/sections/sections.js` lists the rendered sections (`[{ id: 'home', Component: Hero }]`). `App.jsx` renders it and passes the filtered nav items to the Navbar. Each future section (5.2–5.6) adds one entry, and its link appears.

There is no new anchor id. The Navbar links point at existing or future section ids. The Footer has `id="site-footer"` (used by the mobile menu's `inert` handling, not as a link target).

### Design direction
The page's one bold element is the Hero portrait (hero spec §1). The bar is deliberately quiet, borrowing the **Fiori shell bar and IconTabBar** vocabulary rather than a generic SaaS nav:
- The brand is a small **monogram tile** (white Sora initials on primary-600, 10px radius), like the logo slot in a Fiori shell bar. No wordmark: the name is the `<h1>` directly under it.
- The active section is marked by a **2px primary underline** sitting on the bar's bottom edge, like the selected-tab bar in a Fiori IconTabBar. It slides between links (shared `layoutId`). No pill, no glow.
- Links are sentence case, Inter 14px medium, muted until active. No all-caps, no separators between links, no arrows.
- One filled element in the bar: the Contact button, once it exists.
- The footer is a single quiet band on `surface-muted`, left-aligned like the Hero.

Rejected defaults: a centred floating "pill" navbar; glassmorphism with a gradient border; an all-caps link row; a footer with a link-column grid and a newsletter field; a `→` on Contact.

---

## 2. Files

All paths are relative to `vite-project/`.

| File | Action | Purpose |
|---|---|---|
| `src/data/navigation.js` | create | `navItems`, `navLabels` (§3) |
| `src/lib/navigation.js` | create | `getNavItems`, `nextHideState`, behaviour constants (§3.3) |
| `src/lib/motion.js` | change (**append at the end only**) | `navReveal`, `menuPanel`, `menuScrim`, `iconSwap`, `indicatorTransition` (§6.1) |
| `src/sections/sections.js` | create | Section registry `sections` (§3.4) |
| `src/hooks/useActiveSection.js` | create | Scroll-spy hook (§4.6) |
| `src/hooks/useHideOnScroll.js` | create | Hide/show + pin hook (§4.7) |
| `src/components/ui/ThemeToggle.jsx` | create | Two-state theme icon button |
| `src/components/layout/SkipLink.jsx` | create | Skip link |
| `src/components/layout/Navbar.jsx` | create | Header bar, owns the menu state |
| `src/components/layout/MobileMenu.jsx` | create | Drop-down panel, scrim, scroll lock, `inert`, Escape/resize |
| `src/components/layout/Footer.jsx` | create | Footer |
| `src/App.jsx` | change | SkipLink, Navbar, registry-driven `<main>`, Footer (§3.5) |
| `src/data/navigation.test.js` | create | AC 1–3 |
| `src/lib/navigation.test.js` | create | AC 4–7 |
| `src/lib/motion.nav.test.js` | create | AC 8–11 |
| `src/hooks/useActiveSection.test.js` | create | AC 12–16 |
| `src/hooks/useHideOnScroll.test.js` | create | AC 17–23 |
| `src/components/ui/ThemeToggle.test.jsx` | create | AC 24–27 |
| `src/components/layout/SkipLink.test.jsx` | create | AC 28 |
| `src/components/layout/Navbar.test.jsx` | create | AC 29–38 |
| `src/components/layout/MobileMenu.test.jsx` | create | AC 39–47 |
| `src/components/layout/Footer.test.jsx` | create | AC 48–52 |
| `src/App.layout.test.jsx` | create | AC 53–59 |

Not changed: `index.css`, `Hero.jsx`, `Button.jsx`, `SocialLinks.jsx`, `useTheme.js`, `src/test/setup.js`, all existing tests. The `.gitkeep` files in `src/components/layout/` and `src/sections/` may be deleted (optional; deletion needs the user's OK under the org policy, so leave them if unsure). No new npm dependencies (`motion`, `react-icons` and `react-dom` are installed).

---

## 3. Data shape

### 3.1 `src/data/navigation.js` (named exports only)
```js
// DUMMY CONTENT — replace with real info
// Nav items in page order. `href` is always `#${id}`. Exactly one item has `cta: true`:
// it renders as the primary button at the right end of the bar instead of a text link.
// An item only appears once a section with the same id is registered in src/sections/sections.js.
export const navItems = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'contact', label: 'Contact', href: '#contact', cta: true },
]

export const navLabels = {
  primaryNav: 'Primary',               // aria-label of the desktop <nav>
  menuNav: 'Menu',                     // aria-label of the <nav> inside the mobile panel
  skipLink: 'Skip to content',
  brandSuffix: 'home',                 // brand link name: `${profile.name}, ${brandSuffix}`
  openMenu: 'Open menu',
  closeMenu: 'Close menu',
  toDark: 'Switch to dark theme',
  toLight: 'Switch to light theme',
  headerSocials: 'Social profiles (header)',
  menuSocials: 'Social profiles (menu)',
  footerSocials: 'Social profiles (footer)',
  backToTop: 'Back to top',
  builtWith: 'Built with React & Tailwind',
}
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `id` | string | yes | Unique; equals the section element id |
| `label` | string | yes | Visible text and accessible name |
| `href` | string | yes | `` `#${id}` `` |
| `cta` | boolean | no (default `false`) | `true` only on `contact` |

### 3.2 Existing data read by these components
- `src/data/profile.js` (default export): `name` (brand link name, copyright), `initials` (monogram text). No changes.
- `src/data/socials.js` (default export): `{ id, label, href, icon }[]`, passed to `SocialLinks`. No changes.

### 3.3 `src/lib/navigation.js` (named exports)
```js
// KEEP IN SYNC with --nav-height (4rem) in src/index.css.
export const NAV_HEIGHT_PX = 64
export const HIDE_MIN_DELTA = 8     // px of travel in one direction before the bar hides or shows
export const SCROLLED_AT = 8        // px; above this the bar gets its solid background
export const PIN_IDLE_MS = 250      // pin ends after this long without a scroll event
export const PIN_MAX_MS = 2000      // pin never lasts longer than this

/** Items whose id is in sectionIds, in navItems order. Never mutates. Non-array sectionIds gives []. */
export function getNavItems(items, sectionIds) { … }

/**
 * Pure hide/show decision. state = { hidden: boolean, anchorY: number }, y = current scrollY.
 * - y <= threshold                → { hidden: false, anchorY: y }
 * - y - anchorY >= minDelta       → { hidden: true,  anchorY: y }
 * - anchorY - y >= minDelta       → { hidden: false, anchorY: y }
 * - otherwise                     → state unchanged (same hidden, same anchorY)
 */
export function nextHideState(state, y, { threshold = NAV_HEIGHT_PX, minDelta = HIDE_MIN_DELTA } = {}) { … }
```
`anchorY` only moves when a decision is made, so slow trackpad scrolling in 1–4px steps still adds up to a hide.

### 3.4 `src/sections/sections.js`
```js
import Hero from './Hero.jsx'

// The sections rendered in <main>, in page order. Each id must equal the id of the
// section's root element and an id in src/data/navigation.js. Adding an entry here
// makes its nav link (or the Contact button) appear automatically.
export const sections = [{ id: 'home', Component: Hero }]
```
The registry lives outside `App.jsx` so `App.jsx` keeps exporting only a component (react-refresh lint rule).

### 3.5 `src/App.jsx` (target shape)
```jsx
import { MotionConfig } from 'motion/react'
import SkipLink from './components/layout/SkipLink.jsx'
import Navbar from './components/layout/Navbar.jsx'
import Footer from './components/layout/Footer.jsx'
import { navItems } from './data/navigation.js'
import { getNavItems } from './lib/navigation.js'
import { sections } from './sections/sections.js'

const visibleNavItems = getNavItems(navItems, sections.map((s) => s.id))

function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SkipLink />
      <Navbar items={visibleNavItems} />
      <main id="main" tabIndex={-1} className="focus:outline-none">
        {sections.map(({ id, Component }) => <Component key={id} />)}
      </main>
      <Footer />
    </MotionConfig>
  )
}
export default App
```
- Everything stays inside `MotionConfig` (keeps `App.motion.test.jsx` passing: its wrapper is still `container.firstElementChild`).
- `section#home` stays the first element child of `main` (keeps `App.test.jsx` AC 42 passing).
- `focus:outline-none` on `main` only: `main` is a non-interactive skip target focused programmatically, and a 2px ring around the whole page would be noise. No interactive element gets `outline-none`.

---

## 4. Component and hook API

### 4.1 `Navbar` (`src/components/layout/Navbar.jsx`, default export)
| Prop | Type | Required | Default |
|---|---|---|---|
| `items` | `{ id, label, href, cta? }[]` | yes | — (App passes the filtered list) |
| `profile` | object | no | default import of `src/data/profile.js` |
| `socials` | array | no | default import of `src/data/socials.js` |
| `labels` | object | no | `navLabels` |

Internals:
- `links = items.filter((i) => !i.cta)`; `cta = items.find((i) => i.cta)` (first one only; `undefined` means no button).
- `activeId = useActiveSection(items.map((i) => i.id))` (memoise the id array on `ids.join(',')`).
- `const [open, setOpen] = useState(false)`, `const [focusWithin, setFocusWithin] = useState(false)`, `toggleRef` on the hamburger.
- `const { hidden, scrolled } = useHideOnScroll({ disabled: open || focusWithin })`.
- `closeMenu(reason)`: `setOpen(false)`; if `reason` is `'escape'` or `'scrim'`, focus `toggleRef.current`. For `'link'` and `'resize'`, focus is not moved.
- Keyboard focus keeps the bar visible, pointer focus does not. A `pointerDownRef` is set to `true` in the header's `onPointerDown`. `onFocus={() => { setFocusWithin(!pointerDownRef.current); pointerDownRef.current = false }}` and `onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocusWithin(false) }}`. Reason: a mouse click on a link focuses it in Chromium, and that must not keep the bar from hiding until the user clicks elsewhere; keyboard focus must keep it shown. (Do not use `:focus-visible` matching here: jsdom support is unreliable.)
- Renders a fragment: `<motion.header>…</motion.header>` then `<MobileMenu …/>` (sibling, so the panel's `position: fixed` is not affected by the header's transform, and its DOM position directly follows the hamburger in focus order).

### 4.2 `MobileMenu` (`src/components/layout/MobileMenu.jsx`, default export)
| Prop | Type | Required | Default |
|---|---|---|---|
| `open` | boolean | yes | — |
| `onClose` | `(reason: 'escape' \| 'scrim' \| 'link' \| 'resize') => void` | yes | — |
| `links` | `{ id, label, href }[]` | yes | — |
| `cta` | `{ id, label, href }` \| undefined | no | `undefined` |
| `activeId` | string \| null | no | `null` |
| `socials` | array | yes | — |
| `labels` | object | no | `navLabels` |

Behaviour while `open` is true (every effect cleans up on close **and** on unmount):
1. **Scroll lock and inert** (in a `useLayoutEffect` keyed on `open`): save `document.documentElement.style.overflow`, set it to `'hidden'`; `setAttribute('inert', '')` on `document.getElementById('main')` and `document.getElementById('site-footer')` (skip either if absent). Cleanup restores the saved overflow value and removes both `inert` attributes. Comment in the file: this deliberately reaches into the DOM; `inert` keeps focus inside the header and panel without a hand-written trap.
2. **Initial focus** (in a `useEffect` keyed on `open`): focus the first `<a>` inside the panel.
3. **Escape** (document `keydown`): `onClose('escape')`.
4. **Resize**: `window.matchMedia('(min-width: 48rem)')` `change` listener; when `matches` becomes true, `onClose('resize')`. Guard `typeof window.matchMedia === 'function'`.
5. **Scrim click**: `onClose('scrim')`.
6. **Link click** (any link or the Contact button in the panel): `flushSync(() => onClose('link'))` from `react-dom`. It must **not** call `preventDefault()`. `flushSync` makes the layout-effect cleanup (overflow and `inert` removal) run before the browser performs the default anchor scroll, so the jump is never blocked by `overflow: hidden`.

### 4.3 `ThemeToggle` (`src/components/ui/ThemeToggle.jsx`, default export)
| Prop | Type | Required | Default |
|---|---|---|---|
| `labels` | object | no | `navLabels` |
| `className` | string | no | `''` |

Calls `useTheme()` itself (the only consumer, per the foundation spec). `resolvedTheme === 'dark'` → label `labels.toLight`, icon `FiSun`, `data-icon="sun"`; otherwise label `labels.toDark`, icon `FiMoon`, `data-icon="moon"`. The icon shows the theme you will switch **to**, matching the label. `onClick={toggleTheme}`. Renders `<button type="button" aria-label={…}>`, no `aria-pressed` (the label states the action).

### 4.4 `SkipLink` (`src/components/layout/SkipLink.jsx`, default export)
| Prop | Type | Required | Default |
|---|---|---|---|
| `label` | string | no | `navLabels.skipLink` |
| `target` | string | no | `'#main'` |

### 4.5 `Footer` (`src/components/layout/Footer.jsx`, default export)
| Prop | Type | Required | Default |
|---|---|---|---|
| `profile` | object | no | default import of `profile.js` |
| `socials` | array | no | default import of `socials.js` |
| `labels` | object | no | `navLabels` |
| `year` | number | no | `new Date().getFullYear()` (evaluated at render) |

### 4.6 `useActiveSection(ids)` (`src/hooks/useActiveSection.js`, default export)
- **Returns** the active id (string), or `null` when `ids` is empty. Initial value `ids[0] ?? null`.
- If `typeof IntersectionObserver === 'undefined'`, returns `ids[0] ?? null` and sets nothing up.
- Otherwise creates **one** observer with `{ rootMargin: \`-${NAV_HEIGHT_PX}px 0px -55% 0px\`, threshold: 0 }` and observes `document.getElementById(id)` for each id, skipping ids with no element. It keeps a `Map<id, isIntersecting>`; after each callback, the active id is the **first id in `ids` order** whose entry is intersecting. If none intersect, the previous value is kept.
- **Page bottom**: a passive `scroll` listener on `window`. When `document.documentElement.scrollHeight > window.innerHeight` (page is scrollable) **and** `window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2`, the active id is the last id. Evaluated on scroll events only, never on mount (jsdom reports `scrollHeight` 0).
- Re-subscribes when the id list changes (key on `ids.join(',')`). Cleanup: `observer.disconnect()` and remove the scroll listener.

### 4.7 `useHideOnScroll({ disabled = false } = {})` (`src/hooks/useHideOnScroll.js`, default export)
- **Returns** `{ hidden: boolean, scrolled: boolean, pin: () => void }`.
- Uses `const { scrollY } = useScroll()` and `useMotionValueEvent(scrollY, 'change', (latest) => …)` from `motion/react` (skill Navbar pattern). Initial state comes from `scrollY.get()`: `scrolled = y > SCROLLED_AT`, `hidden = false`, `anchorY = y`. The callback must use its `latest` argument (tests drive it directly).
- On each change: `scrolled = latest > SCROLLED_AT`. If `disabled` or pinned: `hidden = false`, `anchorY = latest` (and, if pinned, restart the idle timer). Otherwise `{ hidden, anchorY } = nextHideState(current, latest)`.
- When `disabled` turns true, `hidden` becomes `false` immediately (not only at the next scroll event).
- **Pin** (§6.3): `pin()` sets pinned, `hidden = false`, starts an idle timer of `PIN_IDLE_MS` and a cap timer of `PIN_MAX_MS`. Any scroll change while pinned restarts the idle timer. When either timer fires: unpin, clear both timers, `anchorY = scrollY.get()`.
- **Automatic pin**: a `click` listener on `document` (bubble phase) calls `pin()` when `event.target.closest?.('a[href^="#"]')` matches an anchor whose `href` attribute is longer than `'#'`. This covers nav links, the brand, the Contact button, the Hero CTAs, the footer link and future in-section links without wiring each one.
- Cleanup on unmount: remove the click listener, clear both timers.

---

## 5. Layout and visual

Breakpoints: mobile < 640, tablet 640–1024, desktop > 1024. The menu switch happens at Tailwind `md` (768px, `48rem`).

### 5.1 Header skeleton
```jsx
<motion.header
  data-hidden={String(hidden && !open)}
  data-scrolled={String(scrolled || open)}
  variants={navReveal} initial={false} animate={hidden && !open ? 'hidden' : 'visible'}
  onPointerDown={…} onFocus={…} onBlur={…}
  className={`fixed inset-x-0 top-0 z-50 h-[var(--nav-height)] border-b transition-colors duration-300 ${
    scrolled || open ? 'border-border bg-surface/85 backdrop-blur-md' : 'border-transparent bg-transparent'}`}>
  <div className="mx-auto flex h-full max-w-6xl items-center gap-2 px-5 sm:px-8 lg:px-8">
    {/* 1 brand */}  {/* 2 nav (md+) */}  {/* 3 socials (lg+) */}  {/* 4 toggle */}  {/* 5 Contact (md+) */}  {/* 6 hamburger (<md) */}
  </div>
</motion.header>
```
The inner container uses the same `max-w-6xl` and horizontal padding as the Hero grid, so the monogram lines up with the Hero text column. The header contains no headings.

**DOM and focus order** (left to right): brand → primary nav links → socials → theme toggle → Contact → hamburger.

| # | Element | Classes / markup |
|---|---|---|
| 1 | Brand link | `<a href="#home" aria-label={\`${profile.name}, ${labels.brandSuffix}\`} className="mr-auto -ml-1 grid size-11 place-items-center rounded-xl">` containing `<span aria-hidden="true" className="grid size-9 place-items-center rounded-[0.625rem] bg-primary-600 font-display text-sm font-semibold tracking-[-0.02em] text-white transition-colors duration-150 group-hover:bg-primary-700">{profile.initials}</span>` (add `group` to the link). The 44px link wraps the 36px tile, so the target is 44×44. |
| 2 | Primary nav | `<nav aria-label={labels.primaryNav} className="hidden md:block">` → `<ul className="flex items-center gap-1">` → one `<li>` per `links` item → link (below) |
| 3 | Socials | `<div className="hidden items-center lg:flex"><span aria-hidden="true" className="mx-2 h-6 w-px bg-border" /><SocialLinks items={socials} label={labels.headerSocials} /></div>` (wrapper div, because `SocialLinks` already sets `flex`) |
| 4 | Theme toggle | `<ThemeToggle />` (all breakpoints) |
| 5 | Contact | only when `cta`: `<Button href={cta.href} size="md" aria-current={activeId === cta.id ? 'location' : undefined} className="ml-2 hidden md:inline-flex">{cta.label}</Button>` |
| 6 | Hamburger | `<button ref={toggleRef} type="button" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? labels.closeMenu : labels.openMenu} onClick={() => setOpen((o) => !o)} className="-mr-1 inline-grid size-11 place-items-center rounded-full text-fg transition-colors duration-150 hover:bg-primary-600/10 md:hidden dark:hover:bg-primary-400/10">` with `FiX` when open, else `FiMenu` (`size-6`, `aria-hidden`, `focusable="false"`), swapped without animation |

**Nav link** (desktop):
```jsx
<a href={item.href} aria-current={active ? 'location' : undefined}
   className={`relative inline-flex h-11 items-center rounded-lg px-3 text-sm font-medium transition-colors duration-150 ${
     active ? 'text-fg' : 'text-fg-muted hover:text-fg'}`}>
  {item.label}
  {active && <motion.span data-testid="nav-indicator" layoutId="nav-active" transition={indicatorTransition}
     aria-hidden="true" className="absolute inset-x-3 -bottom-[11px] h-0.5 rounded-full bg-primary-600 dark:bg-primary-400" />}
</a>
```
The `-bottom-[11px]` offset places the underline on the header's bottom border line (64px bar, 44px link, centred: 10px below the link plus the 1px border). The implementer may adjust the pixel value so the line sits exactly on the bar edge.

**Contact button** reuses `Button` primary (white on primary-600, about 4.6:1, both themes). Hover lift and press come from Button.

**Bar background**: transparent at the top so the Hero's canvas runs to the viewport edge; `bg-surface/85 backdrop-blur-md border-border` once `scrolled` (or while the menu is open). The change is a Tailwind colour transition (`transition-colors duration-300`), not motion.

### 5.2 Per breakpoint
| | Mobile < 640 | Tablet 640–767 | Tablet 768–1024 | Desktop > 1024 |
|---|---|---|---|---|
| Brand | monogram | monogram | monogram | monogram |
| Text links | in panel | in panel | in bar | in bar |
| Contact (when present) | in panel, full width | in panel, full width | in bar, right end | in bar, right end |
| Socials | in panel | in panel | not in bar (Hero, Footer) | in bar after a divider |
| Theme toggle | bar | bar | bar | bar |
| Hamburger | shown | shown | hidden | hidden |
| Container padding | `px-5` | `sm:px-8` | `px-8` | `lg:px-8`, `max-w-6xl` |

Width budget at 1024px (content box 960px): monogram 44 + 5 links (about 380) + divider 17 + 4 social icons 176 + toggle 44 + Contact about 110 + gaps about 60 ≈ 830px. At 768px (content 704px), without socials: about 640px. Both fit, so the socials stay at `lg` (the plan's `xl` fallback is not needed). Manual check M3 confirms it.

### 5.3 Mobile menu panel
```jsx
<AnimatePresence>
  {open && (
    <>
      <motion.div key="scrim" data-testid="mobile-menu-scrim" aria-hidden="true" onClick={() => onClose('scrim')}
        variants={menuScrim} initial="hidden" animate="show" exit="exit"
        className="fixed inset-x-0 top-[var(--nav-height)] bottom-0 z-40 bg-primary-950/40 md:hidden" />
      <motion.div key="panel" id="mobile-menu" ref={panelRef}
        variants={menuPanel} initial="hidden" animate="show" exit="exit"
        className="fixed inset-x-0 top-[var(--nav-height)] z-40 max-h-[calc(100svh-var(--nav-height))] overflow-y-auto rounded-b-2xl border-b border-border bg-surface px-5 pt-2 pb-6 shadow-lifted sm:px-8 md:hidden">
        <nav aria-label={labels.menuNav}>
          <ul className="divide-y divide-border">
            {links.map((item) => (
              <li key={item.id}>
                <a href={item.href} aria-current={…} onClick={handleLink}
                   className="flex h-14 items-center justify-between font-display text-lg font-medium tracking-[-0.01em] text-fg">
                  {item.label}
                  {active && <span data-testid="menu-active-marker" aria-hidden="true" className="size-1.5 rounded-full bg-primary-600 dark:bg-primary-400" />}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        {cta && <Button href={cta.href} size="lg" onClick={handleLink} aria-current={…} className="mt-5 w-full">{cta.label}</Button>}
        <div className="mt-6 border-t border-border pt-4">
          <SocialLinks items={socials} label={labels.menuSocials} className="-ml-3" />
        </div>
      </motion.div>
    </>
  )}
</AnimatePresence>
```
- The panel drops from under the bar; the scrim tints the rest of the page and closes the menu on click.
- Static active marker (a dot) in the panel. No `layoutId` in the panel.
- Light and dark both use `bg-surface`, `border-border`, `text-fg`; the scrim is `primary-950/40` in both themes.

### 5.4 Skip link
```jsx
<a href={target} className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-surface-raised focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-link focus:shadow-lifted">{label}</a>
```
Rendered before the header and outside it, so it is never translated off-screen with the bar. `z-[60]` puts it above the header (`z-50`).

### 5.5 Footer
```jsx
<footer id="site-footer" className="border-t border-border bg-surface-muted">
  <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between md:py-8">
    <div className="space-y-1">
      <p className="text-sm font-medium text-fg">© {year} {profile.name}</p>
      <p className="text-sm text-fg-muted">{labels.builtWith}</p>
    </div>
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <SocialLinks items={socials} label={labels.footerSocials} className="-ml-3 md:ml-0" />
      <a href="#home" className="inline-flex h-11 items-center gap-2 rounded-full px-3 text-sm font-medium text-link transition-colors duration-150 hover:bg-primary-600/10 dark:hover:bg-primary-400/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 dark:focus-visible:outline-primary-400">
        <FiArrowUp aria-hidden="true" focusable="false" className="size-4" />{labels.backToTop}
      </a>
    </div>
  </div>
</footer>
```
| | Mobile < 640 | Tablet 640–767 | ≥ 768 |
|---|---|---|---|
| Layout | stacked, left-aligned: copyright, built-with, then socials and back-to-top | same | one row: text block left, socials + back-to-top right |

DOM order equals visual order at every width (no `order-*`). The copyright text content is exactly `© {year} {name}` (e.g. `© 2026 Alex Morgan`). The up arrow is functional (direction of the jump), so it is allowed; it is `aria-hidden` and adds nothing to the name.

### 5.6 Contrast (both themes; checked in M6)
| Pair | Light | Dark |
|---|---|---|
| Idle link `fg-muted` on `surface` | #475E75 on #F5F6F7 ≈ 6.2:1 | #A9B4BE on #0E1620 ≈ 8.6:1 |
| Active link `fg` | well above 7:1 | well above 7:1 |
| Indicator (UI, ≥ 3:1) | primary-600 ≈ 4.2:1 | primary-400 ≈ 5.9:1 |
| Contact button | white on primary-600 ≈ 4.6:1 | same |
| Footer text `fg-muted` on `surface-muted` | ≈ 5.7:1 | ≥ 7:1 |
| Back-to-top `link` on `surface-muted` | #005AC4 ≈ 5.5:1 | #75B6FF ≥ 7:1 |

These must hold over the Hero's most tinted background point while the bar is transparent (Hero field opacity ≤ 0.25).

---

## 6. Motion

All timings come from `src/lib/motion.js`. Tailwind `duration-*` classes are used only for CSS colour transitions.

### 6.1 Additions to `src/lib/motion.js` (append after `floatLoop`; nothing above it changes)
```js
// Navbar hide/show (4.1): transform only. Under MotionConfig reducedMotion="user" it snaps.
export const navReveal = {
  visible: { y: 0, transition: { duration: duration.base, ease: ease.inOut } },
  hidden: { y: "-100%", transition: { duration: duration.base, ease: ease.inOut } },
};

// Mobile menu panel: small drop + fade in, quicker fade out.
export const menuPanel = {
  hidden: { opacity: 0, y: -8 },
  show: { opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.out } },
  exit: { opacity: 0, y: -8, transition: { duration: duration.fast, ease: ease.inOut } },
};

// Scrim behind the mobile menu.
export const menuScrim = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: duration.base, ease: ease.out } },
  exit: { opacity: 0, transition: { duration: duration.fast, ease: ease.inOut } },
};

// Theme toggle icon crossfade (micro-interaction, ≤ 200ms).
export const iconSwap = {
  hidden: { opacity: 0, rotate: -90, scale: 0.6 },
  show: { opacity: 1, rotate: 0, scale: 1, transition: { duration: duration.fast, ease: ease.out } },
  exit: { opacity: 0, rotate: 90, scale: 0.6, transition: { duration: duration.fast, ease: ease.inOut } },
};

// Active nav indicator (shared layoutId "nav-active").
export const indicatorTransition = ease.spring;
```

### 6.2 Where each is used
| Element | Motion | Trigger | Timing |
|---|---|---|---|
| Header | `navReveal`, `initial={false}` (no entrance) | `hidden` from `useHideOnScroll` | 300ms `ease.inOut` |
| Active underline | `layoutId="nav-active"`, `indicatorTransition` | `activeId` changes | spring 300/30 |
| Mobile scrim | `menuScrim` in `AnimatePresence` | menu open / close | 300ms in, 150ms out |
| Mobile panel | `menuPanel` in `AnimatePresence` | menu open / close | 300ms in, 150ms out |
| Theme icon | `iconSwap`, `<AnimatePresence initial={false}>`, both icons stacked in one grid cell (`grid` + `col-start-1 row-start-1`) so they crossfade (no `mode="wait"`) | `resolvedTheme` changes | 150ms |
| Contact button | Button's existing hover lift / tap press | pointer | spring |
| Bar background, link colours, hover fills | Tailwind `transition-colors` | state / hover | 150–300ms CSS |

The panel links are **not** staggered (one panel animation; skill rule 7 and the frontend-design "one moment" principle). Nothing in the bar loops.

### 6.3 Pin: no gap after an anchor jump
- Cause: an anchor click scrolls the page down; `nextHideState` sees a downward delta and hides the bar; the target heading lands 64px below the viewport top (its `scroll-margin-top`) with nothing above it.
- Fix: `useHideOnScroll` pins the bar on any click on an in-page anchor (§4.7). While pinned, the bar stays visible and every scroll event restarts a 250ms idle timer. When scrolling has been idle for 250ms (or after 2000ms at most), the pin ends and `anchorY` is reset to the arrival position, so only a fresh user scroll of ≥ 8px downward hides it.
- With reduced motion the jump is instant (CSS `scroll-behavior` guard from the foundation), so the pin simply ends 250ms after the click.
- While the page scrolls past intermediate sections, the underline may slide through them. This is acceptable and shows where the page is going.

### 6.4 Reduced motion
- `MotionConfig reducedMotion="user"` (already in App) disables transform and layout animations: the header **snaps** between shown and hidden; the underline jumps; the panel and scrim only fade; the theme icon only crossfades; Button lift and press are off.
- No content depends on an animation to become visible. Smooth scrolling is already off under reduced motion.

### 6.5 Layout stability
The header is `position: fixed`, so it takes no space; the Hero already pads by `var(--nav-height)`. Initial states use only `opacity`, `y`, `rotate` and `scale`. Target CLS = 0.

---

## 7. Accessibility

- **Landmarks**: exactly one `banner` (`<header>`), one `navigation` named "Primary" (in the bar), one `main` (`id="main"`, `tabIndex={-1}`), one `contentinfo` (`<footer id="site-footer">`). While the mobile menu is open, an extra `navigation` named "Menu" exists. The footer contains no `<nav>`.
- **Headings**: none in the header, panel or footer. The page keeps exactly one `<h1>` (the Hero).
- **Names**: brand link "Alex Morgan, home" (the monogram is `aria-hidden`); text links use their visible label; Contact uses its visible label; theme toggle "Switch to dark theme" / "Switch to light theme"; hamburger "Open menu" / "Close menu"; socials lists "Social profiles (header)", "(menu)", "(footer)" so they can be told apart; back-to-top "Back to top". All icons are `aria-hidden="true" focusable="false"`.
- **State**: the active link and the Contact button (when active) have `aria-current="location"`; others have no `aria-current` attribute. The hamburger has `aria-expanded` and `aria-controls="mobile-menu"`.
- **Focus order**: skip link → brand → nav links → header socials (lg+) → theme toggle → Contact (md+) → hamburger (< md) → [panel: links → Contact → socials, when open] → main content → footer (copyright text is not focusable; socials → back-to-top). No positive `tabIndex`.
- **Keyboard**:
  - Skip link: visible on focus at top-left above the bar; Enter moves focus to `#main`.
  - When keyboard focus enters the header, the bar shows and does not hide while focus stays inside.
  - Hamburger Enter/Space toggles the menu. On open, focus moves to the first panel link. `#main` and `#site-footer` are `inert`, so Tab stays within the header and panel (and then the browser chrome). Escape or a scrim click closes and returns focus to the hamburger. Choosing a link closes the menu and lets the browser move to the target (focus is not pulled back to the hamburger). Growing the viewport to ≥ 768px closes the menu.
- **Focus visibility**: every interactive element uses the global `:focus-visible` outline or the Button/SocialLinks `focus-visible:outline-*` classes. No `outline-none` on interactive elements.
- **Target size**: brand, links, toggle, hamburger, socials and back-to-top are at least 44×44 (links are 44px tall); Contact is 44px (`md`) in the bar and 48px (`lg`) in the panel.
- **Contrast**: §5.6.
- **Motion**: §6.4.

---

## 8. Acceptance criteria

The tester writes at least one test per item. Manual checks are listed separately (M1–M9).

Test notes:
- Reset between tests: `localStorage.clear()`, `document.documentElement.className = ''`, `document.documentElement.style.overflow = ''`, `vi.unstubAllGlobals()`, `vi.useRealTimers()`.
- `src/test/setup.js` already installs a no-op `IntersectionObserver` and a `matchMedia` that never matches. To drive them, use `vi.stubGlobal('IntersectionObserver', Capturing)` (a class that records `options`, observed elements and the callback) and `vi.stubGlobal('matchMedia', …)` / assign `window.matchMedia` with listeners you can fire.
- `window.scrollY`, `window.innerHeight` and `document.documentElement.scrollHeight` are set with `Object.defineProperty(…, { configurable: true, value })`.
- **`useHideOnScroll` tests** mock motion so scroll values are deterministic:
  ```js
  const h = vi.hoisted(() => ({ y: 0, cb: null }))
  vi.mock('motion/react', async (orig) => ({
    ...(await orig()),
    useScroll: () => ({ scrollY: { get: () => h.y } }),
    useMotionValueEvent: (_mv, _event, cb) => { h.cb = cb },
  }))
  const scrollTo = (y) => act(() => { h.y = y; h.cb(y) })
  ```
- **Navbar wiring tests** may mock `../../hooks/useActiveSection.js` and `../../hooks/useHideOnScroll.js` with `vi.fn()` defaults to control `activeId`, `hidden` and `scrolled` and to read the `disabled` argument.
- **MobileMenu tests** render `<><Navbar items={…} /><main id="main" /><footer id="site-footer" /></>` so the `inert` targets exist. Assert the `inert` **attribute** (jsdom does not implement inert behaviour). Exit animations may keep the panel in the DOM briefly; use `waitFor` / `waitForElementToBeRemoved` or assert `aria-expanded="false"`.
- Use `toBeInTheDocument`, not `toBeVisible`, for animated elements.

### Data (`src/data/navigation.test.js`)
1. `navItems` has 6 items with ids, in order, `home, about, skills, experience, projects, contact`; ids are unique; every `href` equals `` `#${id}` ``; every `label` is a non-empty string.
2. Exactly one item has `cta: true`, and its id is `contact`. No other item has a truthy `cta`.
3. `navLabels` has every key listed in §3.1, each a non-empty string; `navLabels.builtWith === 'Built with React & Tailwind'`; the three socials labels are distinct from each other and from `'Social profiles'`.

### Pure helpers (`src/lib/navigation.test.js`)
4. `getNavItems` returns items in `navItems` order regardless of the order of `sectionIds`, drops items without a matching id, returns `[]` for `[]`, `undefined` or a non-array, and does not mutate either input.
5. `getNavItems(navItems, ['home'])` returns only the Home item (no Contact); `getNavItems(navItems, navItems.map(i => i.id))` returns all 6, including the `cta` item.
6. `nextHideState`: with `y <= 64` it returns `{ hidden: false, anchorY: y }` even if `hidden` was true; from `{ hidden: false, anchorY: 200 }`, `y = 208` gives `{ hidden: true, anchorY: 208 }`; from `{ hidden: true, anchorY: 400 }`, `y = 392` gives `{ hidden: false, anchorY: 392 }`; from `{ hidden: true, anchorY: 400 }`, `y = 405` and `y = 395` return the input state unchanged (same `hidden`, `anchorY: 400`); custom `threshold` / `minDelta` options are honoured.
7. Constants: `NAV_HEIGHT_PX === 64` and `src/index.css` contains `--nav-height: 4rem` (read the file, as `motion.test.js` does); `HIDE_MIN_DELTA === 8`, `SCROLLED_AT === 8`, `PIN_IDLE_MS === 250`, `PIN_MAX_MS === 2000`.

### Motion tokens (`src/lib/motion.nav.test.js`)
8. `navReveal.visible` has `y: 0` and `navReveal.hidden` has `y: '-100%'`; both transitions use `duration.base` and `ease.inOut`; neither state animates any key other than `y` (besides `transition`).
9. `menuPanel` and `menuScrim` only animate `opacity` and `y` (scrim: `opacity` only); `show` uses `duration.base`, `exit` uses `duration.fast`; `menuPanel.hidden` and `exit` have `y: -8`.
10. `iconSwap` only animates `opacity`, `rotate` and `scale`, and every transition duration is ≤ 0.2.
11. `indicatorTransition` deep-equals `ease.spring`. Every new export (`navReveal`, `menuPanel`, `menuScrim`, `iconSwap`, `indicatorTransition`) appears in `src/lib/motion.js` **after** the `floatLoop` export (source-text index check), and `heroSequence`, `photoIn` and `floatLoop(12)` still equal their hero-spec values.

### `useActiveSection` (`src/hooks/useActiveSection.test.js`)
12. With a capturing IntersectionObserver and elements `#home`, `#about`, `#projects` in the document: the initial value is `'home'`; after a callback with `about` intersecting and `home` not, it returns `'about'`; when `home` and `about` both intersect, it returns `'home'` (first in `ids` order); when a later callback reports no intersections, the previous value is kept.
13. The observer is created once with `rootMargin: '-64px 0px -55% 0px'`, observes each existing element, and skips an id that has no element (no throw).
14. With `scrollHeight = 3000`, `innerHeight = 800` and a `scroll` event at `scrollY = 2200`, it returns the last id. With `scrollHeight` not greater than `innerHeight`, a scroll event does not force the last id.
15. With `IntersectionObserver` stubbed to `undefined`, it returns `ids[0]` without throwing. With `ids = []` it returns `null`.
16. Unmounting calls `disconnect()` and removes the `scroll` listener (spy on `window.removeEventListener`).

### `useHideOnScroll` (`src/hooks/useHideOnScroll.test.js`, motion mocked as above)
17. At `y = 0` the initial result is `{ hidden: false, scrolled: false }` and `pin` is a function; with `h.y = 500` before render, `scrolled` is `true` and `hidden` is `false`.
18. Scrolling 0 → 300 gives `hidden: true`; then 300 → 290 gives `hidden: false`; any value ≤ 64 gives `hidden: false`; steps of 3px downward from 300 hide the bar once the total reaches 8px.
19. `scrolled` is `true` for `y = 9` and `false` for `y = 8`.
20. With `disabled: true`, scrolling 0 → 300 → 600 never hides. Re-rendering a hidden bar with `disabled: true` makes `hidden` false without any scroll event.
21. With fake timers: after `pin()`, `hidden` is false; scroll events 300 → 900 at 100ms intervals do not hide; after `PIN_IDLE_MS` with no scroll the pin ends, and a further scroll from 900 to 905 does not hide while 900 to 908 does (anchor reset to the arrival point). Continuous scroll events every 100ms keep the pin no longer than `PIN_MAX_MS` (2000ms).
22. A click on a document anchor `<a href="#about">` pins (a following 0 → 300 scroll does not hide within the idle window). Clicks on `<a href="#">`, `<a href="https://example.com">` and a `<button>` do not pin (the same scroll hides).
23. After unmount, a click on `<a href="#about">` and advancing timers produce no error or React warning, and `vi.getTimerCount()` is 0.

### ThemeToggle (`src/components/ui/ThemeToggle.test.jsx`)
24. With no stored theme and the OS light: a `button` of `type="button"` named "Switch to dark theme" renders, containing an element with `data-icon="moon"` and none with `data-icon="sun"`.
25. Clicking it adds `dark` to `<html>`, stores `localStorage.theme === 'dark'` and renames it "Switch to light theme"; clicking again removes `dark`, stores `'light'` and restores the first name.
26. With `matchMedia('(prefers-color-scheme: dark)')` matching and nothing stored, the first render is named "Switch to light theme" and `<html>` has `dark`. With `'light'` stored and the OS dark, it is named "Switch to dark theme".
27. Its `<svg>` has `aria-hidden="true"`; the button has the class `size-11` and no `aria-pressed` attribute.

### SkipLink (`src/components/layout/SkipLink.test.jsx`)
28. It renders a link named "Skip to content" with `href="#main"` whose class list contains `sr-only` and `focus:not-sr-only`; `label` and `target` props override both.

### Navbar (`src/components/layout/Navbar.test.jsx`)
29. It renders one `banner` that contains a `navigation` named "Primary" and no heading elements.
30. The brand link has `href="#home"` and accessible name "Alex Morgan, home"; it contains the text `AM` inside an `aria-hidden="true"` element.
31. With `items = getNavItems(navItems, ['home'])`: the Primary nav contains exactly one link, "Home" (`href="#home"`), and the banner contains no link named "Contact".
32. With `items = navItems`: the Primary nav contains exactly 5 links, in order Home, About, Skills, Experience, Projects; the banner contains a link named "Contact" with `href="#contact"` and `data-variant="primary"` that is **not** inside the Primary nav.
33. In DOM order within the banner: brand link, Primary nav links, header socials list, theme toggle, Contact link, hamburger button.
34. Active state with the real hook (no-op observer): the Home link has `aria-current="location"`, no other link has `aria-current`, and exactly one `[data-testid="nav-indicator"]` exists, inside the Home link. With `useActiveSection` mocked to `'projects'`, the Projects link has it instead; mocked to `'contact'`, the Contact link has `aria-current="location"` and no `nav-indicator` is rendered.
35. The banner contains a list named "Social profiles (header)" with `socials.length` links, and a button named "Switch to dark theme" or "Switch to light theme".
36. With `useHideOnScroll` mocked: `{ hidden: true, scrolled: true }` gives the header `data-hidden="true"`, `data-scrolled="true"` and the class `backdrop-blur-md`; `{ hidden: false, scrolled: false }` gives `data-hidden="false"` and the class `bg-transparent`.
37. With `useHideOnScroll` mocked as a spy: it is last called with `{ disabled: false }` initially; after `userEvent.tab()` moves focus onto the brand link it is last called with `{ disabled: true }`; after focus moves to an element outside the header it is last called with `{ disabled: false }`; clicking the brand link with `userEvent.click` (pointer) leaves it at `{ disabled: false }`.
38. The hamburger button is named "Open menu", has `aria-expanded="false"`, `aria-controls="mobile-menu"`, `type="button"` and the class `md:hidden`; no element with `id="mobile-menu"` exists while closed.

### MobileMenu (`src/components/layout/MobileMenu.test.jsx`, through `Navbar`)
39. Clicking the hamburger sets `aria-expanded="true"` and renames it "Close menu"; `#mobile-menu` exists and contains a `navigation` named "Menu" with the same non-cta links as `items` in order, plus (with `items = navItems`) a full-width "Contact" link with `data-variant="primary"`, plus a list named "Social profiles (menu)". With `items` = Home only, the panel contains no "Contact" link.
40. On open, `document.activeElement` is the first link in `#mobile-menu`.
41. On open, `document.documentElement.style.overflow === 'hidden'`, `#main` and `#site-footer` have the `inert` attribute, and the `banner` does not; while open, `useHideOnScroll` (spy) is called with `{ disabled: true }` and the header has `data-hidden="false"`.
42. Pressing Escape closes the menu (`aria-expanded="false"`, `#mobile-menu` eventually removed), moves focus to the hamburger, restores `overflow` to its value before opening (test with a pre-set `'auto'`), and removes both `inert` attributes.
43. Clicking `[data-testid="mobile-menu-scrim"]` closes the menu and moves focus to the hamburger.
44. Clicking a panel link closes the menu and removes `overflow: hidden` and both `inert` attributes; the click event is not `defaultPrevented` (check with a document-level listener); focus is **not** moved to the hamburger.
45. With a controllable `matchMedia`, firing a `change` with `matches: true` on the `(min-width: 48rem)` query closes the menu.
46. Unmounting the Navbar while the menu is open restores `overflow` and removes both `inert` attributes, and removes the `keydown` listener.
47. The active item in the panel has `aria-current="location"` and contains `[data-testid="menu-active-marker"]`; no other panel link has either.

### Footer (`src/components/layout/Footer.test.jsx`)
48. It renders one `contentinfo` landmark with `id="site-footer"`, containing no `navigation` landmark and no heading.
49. It contains a list named "Social profiles (footer)" with `socials.length` links whose `href`s equal the data.
50. With `vi.useFakeTimers({ toFake: ['Date'] })` and `vi.setSystemTime(new Date('2031-06-01'))`, the footer contains a paragraph whose text is exactly `© 2031 Alex Morgan` (`profile.name`); passing `year={1999}` renders `© 1999 Alex Morgan`.
51. A link named "Back to top" has `href="#home"`, and its `<svg>` has `aria-hidden="true"`.
52. The text `navLabels.builtWith` is rendered; the footer has no link named after any nav label other than "Back to top" (e.g. no "About", "Projects", "Contact" links), and the only links are the social links plus "Back to top".

### App integration (`src/App.layout.test.jsx`)
53. `<App />` renders, in this DOM order, the skip link, one `banner`, one `main`, one `contentinfo`; the footer comes after `main`.
54. Today the Primary nav contains exactly one link, "Home", and the page contains no link named "Contact".
55. `main` has `id="main"` and `tabindex="-1"`; `main.firstElementChild` is `section#home`; the page has exactly one `level: 1` heading, named `profile.name`.
56. Every entry in `sections` (from `src/sections/sections.js`) has an id present in `navItems` and a matching element with that id inside `main`, in registry order.
57. Starting from `document.body`, the first `userEvent.tab()` focuses the skip link and the second focuses the brand link.
58. Clicking the Hero's "View Projects" link (`href="#projects"`) does not throw, and rendering `<App />` logs nothing through `console.error` (spy).
59. `App.test.jsx`, `App.motion.test.jsx` and `motion.test.js` pass unchanged, and the full suite (`npm run test:run`), `npm run lint` and `npm run build` are green.

### Manual browser checks
- **M1** Anchor jump with the bar: at 1280px, scroll a little, then click a nav link (or the Hero "View Projects" once its target exists). The bar stays visible during and after the scroll; the target's top sits directly under the bar with no 64px gap above it. A fresh scroll down of a few pixels then hides the bar, and a scroll up shows it.
- **M2** Hide/show feel: the bar slides out on scroll down and back on scroll up (300ms), is transparent at the very top of the Hero and blurred once scrolled, and never hides within the first 64px.
- **M3** Widths 360 / 640 / 768 / 1024 / 1280 (with a temporary registry entry for all six sections, or by passing `navItems` in a scratch build): no overflow or wrapping in the bar; socials appear at 1024 and up; Contact is the right-most item from 768; below 768 only monogram, toggle and hamburger show.
- **M4** Keyboard-only: Tab from the address bar shows the skip link top-left above the bar; Enter moves to the content. Tabbing into a hidden bar reveals it. In the mobile menu, Tab never reaches page content, Escape closes and focus returns to the hamburger, choosing a link closes the menu and lands at the section.
- **M5** Screen reader (NVDA or VoiceOver): landmarks banner, navigation "Primary", main, contentinfo; brand announced "Alex Morgan, home"; the current link announced as "current location"; toggle and hamburger names change with state; three social lists are distinguishable.
- **M6** Contrast in light and dark mode over the Hero's most tinted point with the bar transparent and blurred: idle links, active link, underline, Contact button, footer text and back-to-top meet §5.6.
- **M7** OS "reduce motion" on: the bar snaps instead of sliding; the underline jumps; the menu only fades; the theme icon only crossfades; anchor jumps are instant.
- **M8** Theme: first visit follows the OS setting; clicking the toggle switches immediately with no flash, and a reload keeps the choice.
- **M9** Lighthouse (mobile, production build): CLS = 0 with the fixed header; no accessibility regressions from 5.1.

---

## 9. Out of scope

- A three-state (light/dark/system) theme control. `useTheme` still supports it if needed later.
- The About, Skills, Experience, Projects and Contact sections (5.2–5.6). Their links and the Contact button appear when each registers in `src/sections/sections.js`.
- Repeating the nav links in the footer, a sitemap, a newsletter field, or a language switch.
- Re-checking the short-last-section case for `useActiveSection` (the page-bottom rule covers it; re-verify when 5.6 lands).
- URL hash syncing while scrolling (`history.replaceState` on section change) and routing.
- A `scrollbar-gutter` fix for the scroll lock (the menu only exists below 768px).
- Changes to `Button` (for example a smaller size), `SocialLinks`, `useTheme`, `index.css` or the Hero.
- Edits to existing tests; E2E and visual-regression tests.
