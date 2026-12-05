# Plan: About section (Progress 5.2) + follow-up bug 4 (hide-on-scroll pin on hash navigation)

## Goal
Add an `#about` section after the Hero. It holds a short bio, a "currently" line, a quick-facts panel styled like Fiori KPI tiles, and focus-area chips, all with scroll-reveal motion and dummy SAP UI5/Fiori content from `src/data/`. Registering it shows the navbar's About link automatically. The same item fixes review follow-up 4, where the bar hides after hash navigation and leaves a 64px gap.

## Recommendations (decisions this plan assumes)
1. **Content: no repeats of the Hero.** The Hero already shows the name, role, pitch, availability badge and portrait. About adds:
   - **Bio:** 3 short paragraphs (how I got into SAP UX, how I work with business users and backend teams, what I care about: performance, a11y, clean OData models).
   - **"Currently" line:** one sentence, e.g. "Currently: migrating a freestyle UI5 app to Fiori Elements V4 on CAP." Shown as a small accent-dot line under the bio. Hidden when empty.
   - **Quick facts:** 3 KPI-style tiles: *Years of experience* (read from `profile.yearsOfExperience`, not copied), *Fiori apps delivered* (new dummy stat), *Based in* (read from `profile.location`). These echo the Launchpad tiles in `HeroBackground`, so the two sections look related.
   - **Focus areas:** 5 chips: SAPUI5, Fiori Elements, SAP BTP, CAP, OData. This is a short curated list in `about.js`. It is not taken from `skills.js`, because 5.3 Skills shows the full inventory with levels.
   - **No second photo.** The Hero portrait is the only photo, and a second placeholder would add weight and nothing else. The tiles are the visual element.
2. **Create `src/components/ui/SectionHeading.jsx` now.** Skills, Experience, Projects and Contact all need the same eyebrow, h2 and optional intro, so building it once here keeps them consistent. API: `{ id, eyebrow, title, intro?, align = 'left', className }`. It renders `<p>` eyebrow (accent text via `text-accent-fg`), `<h2 id={id}>` using the existing `text-h2` token, and an optional `<p>` intro (`text-fg-muted`, max ~40rem). Each part is a `motion.*` with `variants={fadeUp}`, so it joins a parent's stagger. With no animating parent it renders statically.
3. **Layout:** `section#about` with `aria-labelledby="about-heading"`, `py-20 md:py-28`, the same `max-w-6xl px-5 sm:px-8` container and 12-column grid as the Hero. Heading spans the full width. Bio + currently in `md:col-span-7`, facts + chips in `md:col-span-5`. On mobile everything stacks in one column, bio first. Optional: a faint top divider or `bg-surface-muted` band to separate it from the Hero (decide in spec with the frontend-design skill).
4. **Motion: reuse only, no change to `motion.js`.** Outer `motion.div variants={stagger()} initial="hidden" whileInView="show" viewport={revealViewport}`. Children use `fadeUp`. The tile grid is a nested `stagger(0.08)` with `scaleIn` tiles, and the chips use `fadeIn`. Everything animates once, transform/opacity only, and snaps under the existing `MotionConfig reducedMotion="user"`.
5. **Data in a new `src/data/about.js`.** This leaves `profile.js` and its exact-keys test (`data.gaps.test.js` AC 28) untouched. The section takes `about` and `profile` as props, with defaults from the data files, the same pattern as Hero, so it is easy to test.
6. **Bug 4 fix inside `useHideOnScroll`:** also call `pin()` on `window` `hashchange`, and on mount when `location.hash.length > 1`. Because `PIN_IDLE_MS` is 250ms, a browser hash scroll that lands later than that would miss the mount pin. So if `document.readyState !== 'complete'` and a hash is present, also pin once on `window` `load`. Remove all listeners on unmount. Put the tests in a **new** `src/hooks/useHideOnScroll.hash.test.js` (it copies the motion mock), so the existing test file stays as it is.

## Reuse
- `src/sections/sections.js`: registry; add `{ id: 'about', Component: About }` after `home`
- `src/data/navigation.js`: already has `{ id: 'about', label: 'About', href: '#about' }`, no change
- `src/data/profile.js`: `yearsOfExperience`, `location` (read only)
- `src/lib/motion.js`: `stagger`, `fadeUp`, `fadeIn`, `scaleIn`, `revealViewport`
- `src/sections/Hero.jsx`: container widths, grid, type scale, chip/badge styling (the availability pill classes) for consistency
- `src/components/ui/HeroBackground.jsx`: tile language (rounded-2xl, primary/accent borders) for the KPI tiles
- `src/index.css`: `text-h2` token, `bg-surface-raised`, `shadow-raised`, `text-accent-fg`, `border-border`, `[id]` scroll margin
- `src/hooks/useHideOnScroll.js`: existing `pin()`; `src/lib/navigation.js` `PIN_IDLE_MS`, `PIN_MAX_MS`
- `.claude/skills/motion-ui-animation/SKILL.md` (scroll reveal pattern), `frontend-design` skill

## New files
- `vite-project/src/data/about.js`: `heading { eyebrow, title, intro? }`, `bio: string[]` (2–3), `currently: string`, `stats: [{ id, label, value? , source?: 'yearsOfExperience' | 'location' }]`, `focusAreas: string[]`, `labels { facts, focus }`; every user-facing value marked `// TODO(user)`
- `vite-project/src/data/about.test.js`: shape tests (bio 2–3 non-empty paragraphs, unique stat ids, 3–6 focus areas, the DUMMY header present)
- `vite-project/src/components/ui/SectionHeading.jsx`: reusable eyebrow + h2 + intro
- `vite-project/src/components/ui/SectionHeading.test.jsx`: renders an h2 with the given id and text, eyebrow and intro optional, alignment class
- `vite-project/src/components/ui/StatTile.jsx` (optional, may be inlined in About): one KPI tile `{ value, label }`, with `<dl>` semantics coming from the parent
- `vite-project/src/sections/About.jsx`: the section
- `vite-project/src/sections/About.test.jsx`: landmark/heading wiring, content from data, profile-derived stats, empty `currently` hidden, one h2, no h1, no img
- `vite-project/src/hooks/useHideOnScroll.hash.test.js`: bug 4 tests

## Existing files that need to change (user approval required)
| File | Change |
|---|---|
| `vite-project/src/sections/sections.js` | Import `About` and append `{ id: 'about', Component: About }` after `home` |
| `vite-project/src/hooks/useHideOnScroll.js` | Bug 4: add the `hashchange` listener, the mount pin when a hash is present, the one-time `load` pin when not yet loaded, and cleanup. Update the JSDoc. |
| `vite-project/src/App.layout.test.jsx` | AC 54 asserts that the Primary nav has **only** "Home". With About registered it has Home + About, so the assertion must become `['Home', 'About']` (or be derived from `sections`). This cannot be avoided once About is registered. |

Not changed: `profile.js` (new data goes in `about.js`), `motion.js` (existing tokens are enough), `navigation.js` (data), `index.css`, `App.jsx` (the registry handles it), `useHideOnScroll.test.js` (new test file instead), `src/sections/.gitkeep` (keep it, because `foundation.test.js` AC 9 requires it).

## Tasks
1. [ ] **Bug 4, hook:** in `useHideOnScroll.js`, add a `hashchange` listener that calls `pin()`. On mount, call `pin()` if `window.location.hash.length > 1`. If a hash is present and `document.readyState !== 'complete'`, add a one-time `load` listener that calls `pin()`. Remove both listeners in the existing cleanup. *(approval: useHideOnScroll.js)*
2. [ ] **Bug 4, tests** in `useHideOnScroll.hash.test.js`, with fake timers and the same motion mock:
   - dispatching `hashchange` then scrolling 0→600 keeps the bar shown, and it hides again after `PIN_IDLE_MS`
   - mounting with `location.hash = '#about'` and then scrolling down keeps it shown
   - mounting with no hash or `'#'` hides it as before
   - the `load` pin fires when `readyState` is stubbed to `'loading'`
   - after unmount, `hashchange` and `load` leave no timers and log no errors
3. [ ] Add `src/data/about.js` (dummy content, `TODO(user)` markers) + `about.test.js`.
4. [ ] Build `SectionHeading.jsx` + `SectionHeading.test.jsx`.
5. [ ] Build `About.jsx`: `section#about[aria-labelledby=about-heading]`, `SectionHeading`, bio paragraphs, currently line (only if non-empty), facts as `<dl>` tiles (value as `<dd>`, label as `<dt>`, visual order value-first via flex-col-reverse or CSS), focus chips as `<ul aria-label={labels.focus}>`. Add the scroll-reveal motion described in Recommendation 4, plus light and dark styles.
6. [ ] `About.test.jsx`: renders from props and defaults, `yearsOfExperience`/`location` come from profile, an empty `currently` renders nothing, exactly one h2 and no h1, reduced-motion render has no errors. Assert presence only (not `toBeVisible`), because the setup.js IntersectionObserver mock never fires `whileInView`, so content stays at the hidden variant in jsdom.
7. [ ] Register About in `sections.js` and update `App.layout.test.jsx` AC 54 to Home + About. *(approval: sections.js, App.layout.test.jsx)*
8. [ ] Verify: `npm run lint`, `npm run test:run`, `npm run build`. Manual checks:
   - 360/768/1280 layouts
   - light and dark contrast of the eyebrow, tiles and chips
   - reveal fires once on scroll and does not replay
   - reduced motion snaps
   - About nav link highlights via scroll-spy
   - **bug 4 by hand:** click About, Back to `#home`, Forward to `#about`, reload `/#about`; the bar stays visible each time with no gap above "About"

## Data needed (from user; dummy used until then)
- Bio, 2–3 short paragraphs
- "Currently" line (or empty to hide)
- Number of Fiori apps delivered (or a different second stat, e.g. industries or certifications)
- Focus areas list (default: SAPUI5, Fiori Elements, SAP BTP, CAP, OData)
- Section eyebrow/title wording (default eyebrow "About", title e.g. "Turning SAP processes into apps people enjoy")
- Real `yearsOfExperience` and `location` are already pending in `profile.js`

## Risks / open questions
- **jsdom and `whileInView`:** the global IntersectionObserver mock never reports an intersection, so About content stays at `opacity: 0` in tests. The tests must not use `toBeVisible`. If a visibility test is ever needed, stub IntersectionObserver per test.
- **Load timing for bug 4:** browsers scroll to the hash target at different moments in an SPA. The mount pin plus the `load` pin should cover Chrome, Firefox and Safari, but this must be checked by hand. Plain scroll restoration on reload **without** a hash can still hide the bar on the first restored jump. This is harmless (there is no target heading, and the bar returns on scroll up) and is out of scope unless the user wants it.
- **`hashchange` after an anchor click** pins a second time, which restarts the 2s cap. This is harmless.
- **Overlap with Skills (5.3):** the focus chips repeat 5 skill names. This is intended as a summary. The alternative is deriving them from `skills.js` items with `level: 'expert'`.
- Open: create `SectionHeading` now (recommended) or inline the heading and extract it at 5.3?
- Open: KPI tiles + chips as the visual (recommended), or a secondary photo/illustration?
- Open: second stat "Fiori apps delivered", or something else?
- Open: section background, plain `surface` with a divider or a `surface-muted` band?
