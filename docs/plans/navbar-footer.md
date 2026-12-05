# Plan: Navbar (Progress 4.1) and Footer (4.2)

## Goal
A fixed top navbar with a monogram brand, anchor links that highlight the section in view, social icons, a theme toggle, an accessible mobile menu and a skip link. It hides on scroll down and shows again on scroll up. A footer at the end of the page holds the socials, a copyright line with the current year and name, a back-to-top link and a short "built with" line. All labels come from `src/data/`.

## Recommendations (decisions this plan assumes)
1. **Theme toggle: two states.** One icon button calls `toggleTheme()` from `useTheme` and shows a sun or moon icon. On a first visit the theme still follows the OS, because `useTheme` defaults to `'system'`. After the first click the choice is stored. A three-state control needs a menu or a cycling button, and either one costs more space and is less clear than it is worth here. `useTheme` already supports both, so this decision can be reversed later.
2. **Nav links: render only sections that exist.** `src/data/navigation.js` lists all six items. `App.jsx` keeps one `sections` array (`[{ id: 'home', Component: Hero }, …]`), renders it, and passes the nav items filtered by those ids to the Navbar. There are no dead links or DOM queries, and nothing shifts after mount. Each future section (5.2–5.6) only adds one entry to the array, and its link appears automatically. A small pure helper (`src/lib/navigation.js`, `getNavItems(items, sectionIds)`) does the filtering and can be unit-tested.
3. **Socials by breakpoint.** At `lg` and up they sit in the bar after a divider (6 links + 4 icons + toggle fit in 960px). From `md` to below `lg` the bar shows the links and the toggle only, since there is no room for the socials. Below `md` the bar shows the brand, the toggle and the hamburger, and the socials sit at the bottom of the mobile menu panel. Socials are always in the Hero and the Footer as well.
4. **Mobile menu: a full-height sheet below the bar.** Opening it locks scrolling on `<html>`, sets `inert` on `#main` and `<footer>` (this keeps focus inside without a hand-written focus trap), moves focus to the first link, and closes on Escape, on a link click, on a click on the backdrop, and when the viewport grows to `md` or wider. Closing returns focus to the hamburger button.
5. **Skip link** is its own component, rendered in `App.jsx` before the header, so it is never translated off-screen when the bar hides. It targets `#main`, which gets `tabIndex={-1}`.
6. **scroll-margin-top already exists.** `src/index.css` has `[id] { scroll-margin-top: var(--nav-height) }` and `--nav-height: 4rem`. The bar uses `h-[var(--nav-height)]`, so no CSS change is needed.

## Reuse
- `src/hooks/useTheme.js`: `resolvedTheme`, `toggleTheme` (the Navbar is the only consumer, as the foundation spec expects)
- `src/components/ui/SocialLinks.jsx`: the Navbar (lg+ and the mobile panel) and the Footer, with `items` from `src/data/socials.js` and a distinct `label` per instance (e.g. "Social profiles (footer)") so the landmark lists can be told apart
- `src/data/profile.js`: `name`, `initials` (brand monogram and copyright)
- `src/lib/motion.js`: `duration`, `ease.inOut`, `ease.spring`, `fadeIn`
- `src/index.css`: `--nav-height`, `[id]` scroll margin, semantic colours (`bg-surface`, `border-border`, `text-fg-muted`, `text-link`), the global `:focus-visible` ring
- `react-icons` (already installed): `FiMenu`, `FiX`, `FiSun`, `FiMoon`, `FiArrowUp`
- `.claude/skills/motion-ui-animation/SKILL.md`: the Navbar pattern (`useScroll` + `useMotionValueEvent`, transform only, shared `layoutId`)
- `App.jsx`'s existing `<MotionConfig reducedMotion="user">`: makes the hide/show and the indicator snap instead of slide under reduced motion

## New files
- `src/data/navigation.js`: `navItems` (`{ id, label, href }` for home, about, skills, experience, projects, contact) and `navLabels` (skip link, open/close menu, theme toggle, back to top, built-with text)
- `src/lib/navigation.js`: `getNavItems(items, sectionIds)` pure filter
- `src/hooks/useActiveSection.js`: `useActiveSection(ids)` returns the id of the section in view, using IntersectionObserver (`rootMargin` of `-<nav height> 0px -55% 0px`). It picks the first intersecting id in document order, returns the last id when scrolled to the page bottom, and falls back to `ids[0]` when IntersectionObserver is unavailable (jsdom, old browsers).
- `src/hooks/useHideOnScroll.js`: `useHideOnScroll({ threshold, disabled })` returns `{ hidden, scrolled }` via `useScroll` + `useMotionValueEvent`. It hides only past the nav height after a downward delta of at least 8px, never while `disabled` is true (menu open, or focus inside the header), and `scrolled` drives the bar background.
- `src/components/ui/ThemeToggle.jsx`: icon button, `aria-label` "Switch to dark/light theme", `aria-pressed` omitted (the label states the action), size-11 like the social icons
- `src/components/layout/SkipLink.jsx`: `sr-only` link that becomes visible on focus (fixed, top-left, above the header)
- `src/components/layout/Navbar.jsx`: `<header>` with brand, `<nav aria-label="Primary">` links, active indicator, socials (lg+), toggle, hamburger
- `src/components/layout/MobileMenu.jsx`: the panel (`id="mobile-menu"`), its links, socials, `AnimatePresence` enter/exit, the scroll lock / inert / Escape / resize effects
- `src/components/layout/Footer.jsx`: `<footer>` with socials, `© {year} {name}`, back-to-top link (`#home`), built-with line
- Tests: `src/data/navigation.test.js`, `src/lib/navigation.test.js`, `src/hooks/useActiveSection.test.js`, `src/hooks/useHideOnScroll.test.js`, `src/components/ui/ThemeToggle.test.jsx`, `src/components/layout/{SkipLink,Navbar,MobileMenu,Footer}.test.jsx`

## Existing files that need to change (user approval required)
| File | Change |
|---|---|
| `vite-project/src/App.jsx` | Render `<SkipLink />`, `<Navbar items={…} />`, `<main id="main" tabIndex={-1}>` with a `sections` array, then `<Footer />`. Remove `.gitkeep` from `src/components/layout/` once real files exist (optional). |
| `vite-project/src/lib/motion.js` | Add `navReveal` (`visible: { y: 0 }`, `hidden: { y: '-100%' }`, `duration.base`, `ease.inOut`), `menuPanel` (opacity + `y: -8`, enter `duration.base`, exit `duration.fast`), and `indicatorTransition = ease.spring` |
| `vite-project/src/App.test.jsx` and `src/App.motion.test.jsx` | Only if needed: they still pass as written (one `main`, one `h1`, `section#home` first in main), but new assertions for banner, contentinfo and the skip link belong here or in a new `App.layout.test.jsx` (preferred, no change) |
| `vite-project/src/lib/motion.test.js` | Extend with tests for the new tokens (or put them in a new `motion.nav.test.js`, no change) |

Not changed: `index.css` (scroll margin and nav height already exist), `Hero.jsx` (keeps `pt-[var(--nav-height)]`), `SocialLinks.jsx` (its `className` prop is enough), `useTheme.js`, `src/test/setup.js` (IntersectionObserver is stubbed per test with `vi.stubGlobal`, and the hook guards against it being absent).

## Tasks
1. [ ] Add `src/data/navigation.js` (`navItems`, `navLabels`) with a data test: six unique ids, each `href` equal to `#${id}`, non-empty labels.
2. [ ] Add `src/lib/navigation.js` `getNavItems` with tests (keeps the data order, drops ids without a section, and an empty id list gives `[]`).
3. [ ] Add the nav tokens to `src/lib/motion.js` with tests (durations within the skill limits, transform/opacity only). *(approval: motion.js)*
4. [ ] Build `useActiveSection` with tests: stub IntersectionObserver, fire entries, assert the active id, the bottom-of-page case, the fallback without IntersectionObserver, and disconnect on unmount.
5. [ ] Build `useHideOnScroll` with tests: hidden after a downward scroll past the threshold, shown on upward scroll, never hidden near the top or when `disabled`.
6. [ ] Build `ThemeToggle` with tests: icon and label follow `resolvedTheme`; a click toggles the `dark` class on `<html>` and writes localStorage.
7. [ ] Build `SkipLink` with tests: first focusable element on the page, `href="#main"`, visible on focus.
8. [ ] Build `Navbar` (desktop): fixed `inset-x-0 top-0 z-50`, `h-[var(--nav-height)]`, transparent at the top and `bg-surface/85 backdrop-blur border-b border-border` once `scrolled` (Tailwind colour transition). Brand monogram links to `#home` with an accessible name. Links get `aria-current="location"` when active, and a `motion.span layoutId="nav-active"` underline or pill. Socials at `lg+`, toggle, `motion.header` animated with `navReveal`. Keep it visible while focus is inside it (`onFocus`/`onBlur` set `disabled`). No `h1`/`h2` in the header.
9. [ ] Build `MobileMenu` and wire the hamburger (`md:hidden`, `aria-expanded`, `aria-controls="mobile-menu"`, label switches between open and close). Implement the scroll lock on `<html>`, `inert` on `#main` and `footer`, focus on the first link when opening, Escape and link-click and backdrop close, close at `md` or wider (`matchMedia`), and focus back to the button. Clean every effect up on unmount. Use a separate `layoutId` (`nav-active-mobile`) or a static marker in the panel.
10. [ ] Navbar and MobileMenu tests: links render from the `items` prop only; the active link has `aria-current`; menu open/close by button, Escape, link click; `aria-expanded` is in sync; focus moves in and returns; `<html>` overflow is restored; `inert` is removed on close.
11. [ ] Build `Footer` with tests: `contentinfo` landmark, socials list, copyright contains the current year (`vi.setSystemTime`) and `profile.name`, back-to-top `href="#home"`, built-with text from `navLabels`.
12. [ ] Wire up `App.jsx`: a `sections` array, `getNavItems(navItems, sections.map(s => s.id))`, `SkipLink`, `Navbar`, `main tabIndex={-1}`, `Footer`. Add `App.layout.test.jsx` (banner, nav "Primary" with only the Home link today, contentinfo after main, still exactly one `h1`). *(approval: App.jsx)*
13. [ ] Verify: `npm run lint`, `npm run test:run`, `npm run build`. Manual checks: 360/768/1024/1280 widths; keyboard-only path (skip link, links, toggle, menu, Escape); screen reader names; light and dark mode contrast of links and the indicator on the transparent and blurred bar over the Hero; OS reduced motion (bar snaps, no slide); no CLS from the header; anchor jumps clear the bar.

## Data needed (from user)
- Confirm the nav labels: Home, About, Skills, Experience, Projects, Contact (dummy defaults are used until then)
- Built-with line wording, or "none" (default: "Built with React, Tailwind CSS and Motion.")
- Name for the copyright line comes from `profile.js` (still dummy "Alex Morgan")
- Nothing else new: socials and initials are already in `src/data/`

## Risks / open questions
- **Hidden bar vs anchor jumps:** clicking a link scrolls down, so the bar hides and leaves a 64px gap above the heading. This is acceptable; the alternative (keep the bar visible for about 1s after a nav click) adds state. Decide during the spec.
- **Short last section:** Contact may never reach the IntersectionObserver band, so the hook forces the last id at the page bottom. Re-check when 5.6 lands.
- **`inert` coupling:** MobileMenu reaches `#main` and `footer` through the DOM. This is documented in the component; React 19 supports `inert` natively, and jsdom ignores it, so tests assert the attribute only.
- **Scroll lock jump:** `overflow: hidden` removes the scrollbar on desktop browsers. The menu only exists below `md`, where overlay scrollbars are the norm, so no `scrollbar-gutter` change is planned.
- **Bar width at `lg` (1024px):** 6 links + divider + 4 icons + toggle is tight. If it overflows, move the socials to `xl` in the spec.
- **Contrast over the Hero:** the transparent bar sits on top of `HeroBackground`; link colours must still meet AA there. Check this manually.
- Open: two-state theme toggle (recommended) or light/dark/system?
- Open: keep a "Home" text link, or rely on the brand monogram for `#home` and show five links?
- Open: should the footer repeat the nav links, or only socials, copyright, back-to-top and built-with (recommended)?
- Open: add a highlighted "Contact" button in the bar (like a CTA) once 5.6 exists?
