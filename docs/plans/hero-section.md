# Plan: Hero section (Progress item 5.1)

## Goal
A full-viewport intro section (`<section id="home">`) showing name, role, short pitch, two CTAs ("View Projects" to `#projects`, "Download Resume" PDF) and a profile photo. It has a staggered entrance that finishes in 1.2s or less and a subtle, reduced-motion-safe animated background. All content is read from `src/data/profile.js`.

## Prerequisites (recommended: finish these first as their own Progress items)
**Recommendation:** do **not** fold Steps 1–3 into this plan. They are shared by every section, and each already has its own row, plan and review cycle in Progress.md. Build the Hero only once this gate passes. Task 1 below checks the gate.

| Needed from | Must exist before Hero work starts |
|---|---|
| Step 1 | Demo content removed from `App.jsx` / `App.css` (`src/assets/hero.png`, `react.svg`, `vite.svg` deleted or unused); `index.html` title/meta updated |
| Step 2 | `tailwindcss` + `@tailwindcss/vite` installed and registered in `vite.config.js`; `src/index.css` contains `@import "tailwindcss";` plus theme tokens (`@theme` colours, fonts) and a dark-mode strategy (`@custom-variant dark`); folders `src/components/{layout,ui}`, `src/sections`, `src/data`, `src/hooks`, `src/lib` exist |
| Step 2 (or 6) | `motion` installed; `src/lib/motion.js` with the tokens from `.claude/skills/motion-ui-animation/SKILL.md`; `<MotionConfig reducedMotion="user">` wrapping the app in `main.jsx` or `App.jsx` |
| Step 3 | `src/data/profile.js` exists (placeholder values allowed, see Data needed) |

Not required: Navbar (4.1) and Footer (4.2). The Hero can be built before them. It only has to leave room for a fixed navbar (top padding or `scroll-mt-*`).

## Reuse
- `.claude/skills/motion-ui-animation/SKILL.md`: hero entrance order, background-loop rules and the review checklist
- `src/lib/motion.js` (from Step 2): `fadeUp`, `scaleIn`, `stagger`, `ease.spring`, `duration`
- `src/data/profile.js` (from Step 3): `name`, `role`, `pitch`, `photo`, `resumeUrl`
- `src/test/setup.js`: existing Vitest + RTL setup
- `src/App.test.jsx`: existing smoke test (extend it, don't delete it)

## New files
- `src/components/ui/Button.jsx`: reusable button/link (`variant="primary" | "secondary"`, renders `<a>` when `href` is given, motion hover/tap micro-interaction). The Hero is its first consumer, so it is created here unless Step 4 already created it.
- `src/components/ui/HeroBackground.jsx`: decorative animated gradient blobs/SVG shapes (`aria-hidden`, `pointer-events-none`, static when `useReducedMotion()` is true)
- `src/sections/Hero.jsx`: the section itself; renders data only
- `src/sections/Hero.test.jsx`: RTL tests
- `src/components/ui/Button.test.jsx`: RTL tests for link/button rendering
- `public/resume.pdf`: supplied by user (placeholder until then)
- `src/assets/profile.webp` (or similar): supplied by user (placeholder until then)

## Tasks
1. [ ] **Gate check**: confirm every prerequisite above exists. If any is missing, stop and complete that Progress item first.
2. [ ] Add hero tokens to `src/lib/motion.js`: `heroSequence = stagger(0.1, 0.1)`, plus a `floatLoop` helper for background blobs (duration 8–20s, `repeat: Infinity`, `repeatType: "mirror"`). Budget: 5 items with a 0.1s step and a 0.1s delay; the last item starts at 0.5s and runs 0.6s, ending at 1.1s (1.2s or less).
3. [ ] Make sure `src/data/profile.js` exports the hero fields, each placeholder marked `// TODO(user)`: `name`, `role`, `pitch` (1–2 sentences), `photo` (import or `null`), `photoAlt`, `resumeUrl: "/resume.pdf"`, `cta` labels.
4. [ ] Build `Button.jsx` (+ test): primary/secondary styles with Tailwind tokens, visible focus ring, `whileHover={{ y: -2 }}` and `whileTap={{ scale: 0.97 }}` with `ease.spring`, and support for `href`, `download` and `external` props.
5. [ ] Build `HeroBackground.jsx`: 2–3 blurred gradient blobs at low opacity, animating `transform`/`opacity` only; static under reduced motion; `aria-hidden="true"`; absolutely positioned behind content (`-z-10`), so there is no layout impact.
6. [ ] Build `Hero.jsx`: `<section id="home" aria-labelledby="hero-heading">`, `min-h-svh`, two-column on `md+` (text and photo), stacked on mobile. Use `<h1 id="hero-heading">` for the name. Entrance order: name, role, pitch, CTAs, photo, using `heroSequence` with `initial="hidden" animate="show"`. The photo gets explicit `width`/`height` (no CLS), `fetchpriority="high"` and no lazy loading. If `photo` is null, render an initials/neutral placeholder of the same size.
7. [ ] Wire CTAs: "View Projects" is `href="#projects"` (smooth scroll via `scroll-behavior: smooth` in CSS, disabled under `prefers-reduced-motion`). "Download Resume" is `href={resumeUrl}` with `download`.
8. [ ] Mount `<Hero />` in `App.jsx` (inside `<main>`); update `App.test.jsx` if needed.
9. [ ] Tests (`Hero.test.jsx`): heading shows `profile.name`; role and pitch are rendered; "View Projects" link has `href="#projects"`; resume link has `href` = `resumeUrl` and a `download` attribute; image has non-empty alt; background container is `aria-hidden`. Mock `window.matchMedia` in `src/test/setup.js` if `motion`'s reduced-motion check needs it in jsdom.
10. [ ] Verify: `npm run lint`, `npm run test:run`, `npm run build`. Manually check light/dark mode, 360px mobile width, OS "reduce motion" on, and the motion skill review checklist (sequence 1.2s or less, no CLS, contrast intact).

## Data needed (from user)
- Full name as it should appear
- Role/title (e.g. the job title you want to lead with)
- Short pitch: 1–2 sentences
- Profile photo (square or 4:5, at least 800px on the short side; will be converted to WebP) and the alt text you want
- Resume PDF (it will be served as `/resume.pdf`; tell us the preferred download filename)
- Optional: whether to show social icons in the hero or only in the Navbar/Footer

## Risks / open questions
- **Prerequisite drift:** if Steps 2–3 are skipped, the implementer may install Tailwind/motion ad hoc. The gate in Task 1 prevents this.
- **LCP vs. entrance animation:** fading the photo from `opacity: 0` can delay Largest Contentful Paint. Consider `scaleIn` with a non-zero starting opacity for the photo, or make the `h1` the LCP element. Check this with Lighthouse in Step 6.
- **jsdom:** `matchMedia` is missing in jsdom. Tests may need a stub in `src/test/setup.js`.
- **Anchor target:** `#projects` does not exist until 5.5. The link is harmless until then, but the e2e check of scrolling has to wait.
- **Fixed navbar overlap:** once 4.1 lands, the Hero needs top padding or `scroll-mt` equal to the navbar height.
- Open: Section id `home` or `hero`? (The plan assumes `home` to match navbar labels.)
- Open: Photo style: circular crop, rounded rectangle, or a framed/blob mask?
- Open: Should the background use the brand accent colours from Step 2's theme, or a neutral palette?
