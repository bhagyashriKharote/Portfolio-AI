# Spec: About section (Progress item 5.2) + follow-up bug 4 (pin on hash navigation)

Source plan: `docs/plans/about-section.md`. Builds on `docs/specs/foundation.md` (tokens, `motion.js`, data layer), `docs/specs/hero-section.md` (grid, type scale, pill styling, Launchpad tile language) and `docs/specs/navbar-footer.md` (section registry, `useHideOnScroll`, pin, `getNavItems`). Where this spec and the plan differ, this spec wins.

User decisions (these override the plan where they differ):
1. **Visual: fact tiles + focus chips.** Three Fiori-Launchpad-style tiles: *Years of experience* and *Based in* are **read from `profile.js`** (not copied), plus *Fiori apps delivered* (a new dummy value in `about.js`). Five chips: SAPUI5, Fiori Elements, SAP BTP, CAP, OData. No second photo or illustration.
2. **Create `src/components/ui/SectionHeading.jsx` now** (eyebrow + h2 + optional intro), built for reuse by Skills, Experience, Projects and Contact.
3. New content goes in the new `src/data/about.js`. `profile.js` is unchanged.
4. No new motion tokens. `motion.js` is unchanged.
5. **Bug 4:** call `pin()` on `hashchange`, on mount when `location.hash.length > 1`, and once more on `load` when the document has not finished loading. Tests go in a new `src/hooks/useHideOnScroll.hash.test.js`.

Defaults chosen by the orchestrator (simple to change later): plain page background with a subtle inset top divider (no tinted band). Reload **without** a hash restoring scroll and hiding the bar is out of scope (§9).

Approved edits to existing files, and **only** these:
- `src/sections/sections.js` (register About)
- `src/hooks/useHideOnScroll.js` (bug 4)
- `src/App.layout.test.jsx` (test 54 only: expect Home + About)

Everything else is a new file. All other existing tests must pass **unchanged**.

---

## 1. Summary

`<section id="about">` is the second child of `<main>`, directly after `section#home`. In reading order it shows:

1. a section heading: eyebrow "About" and the `<h2>` "Turning SAP processes into apps people enjoy"
2. a 3-paragraph bio (first paragraph set as a lead)
3. an optional "currently" line with a static accent dot (hidden when empty)
4. three fact tiles (a `<dl>`): Years of experience `7+`, Fiori apps delivered `40+`, Based in `Remote, Europe`
5. a "Focus areas" chip list: SAPUI5, Fiori Elements, SAP BTP, CAP, OData

Registering it in `sections.js` makes the navbar's About link appear and scroll-spy track it, with no Navbar change.

The same item fixes review follow-up 4: after a hash navigation (Back/Forward between hashes, or loading `/#about`) the bar no longer hides and leaves a 64px gap above the target heading.

### Design direction
The page's one bold element stays the Hero portrait. About is deliberately quiet and reads as the next screen of the same Fiori workspace:
- **Tiles are Launchpad KPI tiles, not a stats banner.** White (raised) surface, 16px radius, hairline border, `shadow-raised`; the label sits at the top and the value at the bottom-left, exactly as a Launchpad tile does. This also means DOM order (`<dt>` then `<dd>`) equals visual order, so no `flex-col-reverse` trick is needed. They echo the outline tiles floating in `HeroBackground`.
- **Type carries the bio.** The first paragraph is a lead in `text-fg` at a larger size; the rest are body size in `text-fg-muted`. Line length stays under ~70 characters (`max-w-[38rem]`).
- **The eyebrow is sentence case** in the accent foreground, not a tracked all-caps label. It names the section; it is the only label above the heading.
- **Chips use the primary tint**, so they are distinct from the Hero's teal availability pill (status) while staying in the same pill language.
- **Left-aligned everywhere**, like the Hero.

Rejected defaults: count-up number animation; a big-number row with a gradient accent; icons inside the tiles; hover lift on the tiles (they are not interactive, and lifting would suggest they are); `01 / 02 / 03` numbering; an all-caps tracked eyebrow; a tinted section band; a middle-dot meta line ("7 years · 40 apps · Remote").

---

## 2. Files

All paths are relative to `vite-project/`.

| File | Action | Purpose |
|---|---|---|
| `src/data/about.js` | create | About content (§3.1) |
| `src/data/about.test.js` | create | AC 1–5 |
| `src/components/ui/SectionHeading.jsx` | create | Reusable eyebrow + h2 + optional intro (§4.1) |
| `src/components/ui/SectionHeading.test.jsx` | create | AC 6–12 |
| `src/sections/About.jsx` | create | The section (§4.2). The fact tile is a local, non-exported component in this file (no `StatTile.jsx`). |
| `src/sections/About.test.jsx` | create | AC 13–27 |
| `src/sections/About.reduced.test.jsx` | create | AC 28 |
| `src/App.about.test.jsx` | create | AC 29–31 |
| `src/sections/sections.js` | **change** (approved) | Import `About`, append `{ id: 'about', Component: About }` after `home` (§3.3) |
| `src/App.layout.test.jsx` | **change** (approved, test 54 only) | Expect Home + About (AC 32) |
| `src/hooks/useHideOnScroll.js` | **change** (approved) | Bug 4 (§4.3) |
| `src/hooks/useHideOnScroll.hash.test.js` | create | AC 33–38 |

Not changed: `profile.js`, `navigation.js` (already has the About item), `motion.js`, `index.css`, `App.jsx`, `Navbar.jsx`, `useHideOnScroll.test.js`, every other existing test, and the `.gitkeep` files (`foundation.test.js` AC 9 requires them). No new npm dependencies.

---

## 3. Data shape

### 3.1 `src/data/about.js` (default export, plain JS: no imports, no JSX)
```js
// DUMMY CONTENT — replace with real info
const about = {
  heading: {
    eyebrow: 'About', // TODO(user)
    title: 'Turning SAP processes into apps people enjoy', // TODO(user)
    // intro is optional; About does not use one (the bio follows directly).
  },
  bio: [
    'I started in SAP as an ABAP developer and moved to the front end after watching purchasing and maintenance teams lose hours in dense GUI transactions. Since then I have built SAPUI5 and Fiori apps for procurement, plant maintenance and finance.', // TODO(user)
    'I work closely with business users and backend teams: short workshops to understand the process, clickable prototypes early, and OData services shaped around what each screen actually needs.', // TODO(user)
    'I care about apps that load fast, work with a keyboard and a screen reader, and stay easy to maintain after the project team has moved on.', // TODO(user)
  ],
  currently: 'Currently migrating a freestyle UI5 app to Fiori Elements V4 on CAP.', // TODO(user) — set to '' to hide the line
  stats: [
    { id: 'years', label: 'Years of experience', source: 'yearsOfExperience', suffix: '+' },
    { id: 'apps', label: 'Fiori apps delivered', value: '40+' }, // TODO(user)
    { id: 'location', label: 'Based in', source: 'location', kind: 'text' },
  ],
  focusAreas: ['SAPUI5', 'Fiori Elements', 'SAP BTP', 'CAP', 'OData'], // TODO(user)
  labels: {
    facts: 'At a glance', // visually hidden h3 above the tiles
    focus: 'Focus areas', // visible h3 above the chips, and the list's name
  },
}

export default about
```

| Field | Type | Required | Notes |
|---|---|---|---|
| `heading.eyebrow` | string | no | Hidden when empty |
| `heading.title` | string | yes | The section's `<h2>` |
| `heading.intro` | string | no | Not present today |
| `bio` | string[] | yes | 2–3 non-empty paragraphs. Must not hard-code the years number (it lives in `profile.yearsOfExperience`). |
| `currently` | string | yes (may be `''`) | Line hidden when empty or whitespace-only |
| `stats[].id` | string | yes | Unique |
| `stats[].label` | string | yes | `<dt>` text |
| `stats[].value` | string | one of `value` / `source` | Literal display value |
| `stats[].source` | `'yearsOfExperience' \| 'location'` | one of `value` / `source` | Read from `profile[source]` at render. Never copied into `about.js`. |
| `stats[].suffix` | string | no (default `''`) | Appended to the resolved value (`7` → `7+`) |
| `stats[].kind` | `'number' \| 'text'` | no (default `'number'`) | Controls value size and tile span (§5.3) |
| `focusAreas` | string[] | yes | 3–6 unique non-empty strings |
| `labels.facts`, `labels.focus` | string | yes | Non-empty |

### 3.2 Derived values (computed in `About.jsx`, not stored)
For each stat: `raw = stat.source ? profile[stat.source] : stat.value`. If `raw` is `undefined`, `null` or `''` (after `String(raw).trim()`), the tile is **not rendered**. Otherwise `display = \`${raw}${stat.suffix ?? ''}\``. The text `undefined` or `null` must never appear in the DOM.

### 3.3 `src/sections/sections.js` (target)
```js
import Hero from './Hero.jsx'
import About from './About.jsx'

// (existing comment unchanged)
export const sections = [
  { id: 'home', Component: Hero },
  { id: 'about', Component: About },
]
```

---

## 4. Component and hook API

### 4.1 `SectionHeading` (`src/components/ui/SectionHeading.jsx`, default export only)
| Prop | Type | Required | Default |
|---|---|---|---|
| `id` | string | yes | — (set on the `<h2>`; the section's `aria-labelledby` points at it) |
| `title` | string | yes | — |
| `eyebrow` | string | no | `undefined` (nothing rendered when missing or `''`) |
| `intro` | string | no | `undefined` (nothing rendered when missing, `null` or `''`) |
| `align` | `'left' \| 'center'` | no | `'left'` (any other value behaves as `'left'`) |
| `className` | string | no | `''` (appended to the root's classes) |

Markup:
```jsx
<div data-align={a} className={`${a === 'center' ? 'mx-auto text-center' : 'text-left'} ${className}`}>
  {eyebrow && <motion.p variants={fadeUp} className="font-display text-sm font-semibold text-accent-fg">{eyebrow}</motion.p>}
  <motion.h2 id={id} variants={fadeUp} className={`mt-3 max-w-3xl font-display text-h2 text-fg ${a === 'center' ? 'mx-auto' : ''}`}>{title}</motion.h2>
  {intro && <motion.p variants={fadeUp} className={`mt-5 max-w-[40rem] text-lg/[1.7] text-fg-muted ${a === 'center' ? 'mx-auto' : ''}`}>{intro}</motion.p>}
</div>
```
- The root is a plain `div` (not `motion.*`), so the eyebrow, h2 and intro register as direct variant children of the nearest animating `motion` ancestor and join its stagger.
- With no animating ancestor, nothing sets `initial`, so the parts render statically (no inline `opacity: 0`).
- When there is no eyebrow, the h2 drops `mt-3` (use `eyebrow ? 'mt-3' : ''`).
- No `uppercase` or wide-tracking classes on the eyebrow (design rule).
- `text-h2` already sets size, line height, tracking and weight (600) from `index.css`; do not add `font-*` weight classes to the h2.

### 4.2 `About` (`src/sections/About.jsx`, default export only)
| Prop | Type | Required | Default |
|---|---|---|---|
| `about` | object (§3.1) | no | default import of `src/data/about.js` |
| `profile` | object | no | default import of `src/data/profile.js` |

Same "props with data defaults" pattern as `Hero`. A local `FactTile({ label, value, kind })` component renders one tile; it is not exported.

Ids used: `about` (section), `about-heading` (h2), `about-facts-heading` (sr-only h3), `about-focus-heading` (visible h3). Test ids: `about-divider`, `about-reveal`, `about-currently`, `about-fact` (each tile, with `data-stat-id` and `data-kind`).

### 4.3 `useHideOnScroll` changes (bug 4)
Return value, props and all existing behaviour are unchanged. Inside the existing click-listener effect (keyed on `[pin, clearTimers]`):

```js
useEffect(() => {
  const onClick = (event) => { /* unchanged */ }
  const onHashChange = () => pin()
  const onLoad = () => pin()

  document.addEventListener('click', onClick)
  window.addEventListener('hashchange', onHashChange)

  // A page opened (or reloaded) at /#section: the browser scrolls to the target after mount,
  // possibly later than PIN_IDLE_MS, so pin now and once more on `load`.
  if (window.location.hash.length > 1) {
    pin()
    if (document.readyState !== 'complete') window.addEventListener('load', onLoad, { once: true })
  }

  return () => {
    document.removeEventListener('click', onClick)
    window.removeEventListener('hashchange', onHashChange)
    window.removeEventListener('load', onLoad)
    pinnedRef.current = false
    clearTimers()
  }
}, [pin, clearTimers])
```
- `hashchange` covers Back/Forward between hashes and any script that sets `location.hash`. After an anchor click it pins a second time (restarting the 2s cap); that is harmless.
- `'#'` alone (length 1) does not pin on mount.
- Lint fallback: if `react-hooks` lint flags the synchronous `pin()` in the effect body (set-state-in-effect), extract the ref/timer part of `pin` into `startPin()` (sets `pinnedRef`, clears and starts both timers) and call `startPin()` on mount. `hidden` is already `false` on mount, so behaviour is identical. `pin()` becomes `startPin()` + the `hidden: false` state update.
- Update the JSDoc: add a bullet saying the bar also pins on `hashchange` and on mount/`load` when the URL has a hash.

---

## 5. Layout and visual

Breakpoints: mobile < 640, tablet 640–1024 (the two-column switch is at `md`, 768px), desktop > 1024.

### 5.1 Skeleton
```jsx
<section id="about" aria-labelledby="about-heading" className="relative">
  <div data-testid="about-divider" aria-hidden="true" className="mx-auto max-w-6xl px-5 sm:px-8 lg:px-8">
    <div className="h-px bg-border" />
  </div>

  <motion.div data-testid="about-reveal" variants={stagger()} initial="hidden" whileInView="show" viewport={revealViewport}
    className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-y-10 px-5 py-20 sm:px-8 md:grid-cols-12 md:gap-x-10 md:gap-y-14 md:py-28 lg:gap-x-16 lg:px-8">

    <SectionHeading id="about-heading" eyebrow={heading.eyebrow} title={heading.title} intro={heading.intro} className="md:col-span-12" />

    <div className="md:col-span-7">
      {bio.map((p, i) => (
        <motion.p key={i} variants={fadeUp} className={i === 0
          ? 'max-w-[38rem] text-lg/[1.65] text-fg sm:text-xl/[1.6]'
          : 'mt-5 max-w-[38rem] text-[1.0625rem]/[1.7] text-fg-muted'}>{p}</motion.p>
      ))}
      {currently.trim() && (
        <motion.p data-testid="about-currently" variants={fadeUp} className="mt-8 flex max-w-[38rem] items-start gap-3 text-[0.9375rem]/6 font-medium text-fg">
          <span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-accent-500" />
          <span>{currently}</span>
        </motion.p>
      )}
    </div>

    <div className="space-y-10 md:col-span-5">
      <div>
        <h3 id="about-facts-heading" className="sr-only">{labels.facts}</h3>
        <motion.dl variants={stagger(0.08)} aria-labelledby="about-facts-heading" className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-2">
          {resolvedStats.map((s) => <FactTile key={s.id} … />)}
        </motion.dl>
      </div>
      <motion.div variants={stagger(0.04)}>
        <motion.h3 id="about-focus-heading" variants={fadeIn} className="font-display text-sm font-semibold text-fg-muted">{labels.focus}</motion.h3>
        <ul aria-labelledby="about-focus-heading" className="mt-3 flex flex-wrap gap-2">
          {focusAreas.map((f) => (
            <motion.li key={f} variants={fadeIn} className="inline-flex h-9 items-center rounded-full border border-primary-600/25 bg-primary-50 px-3.5 text-sm font-medium text-primary-800 dark:border-primary-400/30 dark:bg-primary-950/40 dark:text-primary-200">{f}</motion.li>
          ))}
        </ul>
      </motion.div>
    </div>
  </motion.div>
</section>
```
- The container widths, padding and 12-column grid match the Hero, so the About text column lines up with the Hero name.
- The divider is static, decorative and inset to the content column (not full-bleed). It sits at the section's top edge, so after an anchor jump it lands right under the bar and the heading follows 80px (mobile) / 112px (md+) below.
- DOM order equals visual order at every width (no `order-*`).

### 5.2 Per breakpoint
| | Mobile < 640 | Tablet 640–767 | Tablet 768–1024 | Desktop > 1024 |
|---|---|---|---|---|
| Columns | 1 (heading, bio, currently, tiles, chips) | 1 | 12-col: heading 12, bio 7, facts+chips 5 | same, `lg:gap-x-16` |
| Vertical padding | `py-20` | `py-20` | `md:py-28` | `md:py-28` |
| Tile grid | 2 cols; text tile spans 2 | 3 cols in one row; text tile spans 1 | 2 cols; text tile spans 2 | 2 cols; text tile spans 2 |
| Lead paragraph | `text-lg` | `sm:text-xl` | `sm:text-xl` | `sm:text-xl` |
| Container padding | `px-5` | `sm:px-8` | `px-8` | `lg:px-8`, `max-w-6xl` |

### 5.3 Fact tile (local `FactTile`)
```jsx
<motion.div data-testid="about-fact" data-stat-id={id} data-kind={kind} variants={scaleIn}
  className={`flex min-h-28 flex-col justify-between gap-4 rounded-2xl border border-border bg-surface-raised p-4 shadow-raised sm:p-5 ${
    kind === 'text' ? 'col-span-2 sm:col-span-1 md:col-span-2' : ''}`}>
  <dt className="text-sm font-medium text-fg-muted">{label}</dt>
  <dd className={kind === 'text'
    ? 'font-display text-xl font-semibold tracking-[-0.01em] text-fg'
    : 'font-display text-4xl font-semibold tracking-[-0.03em] text-primary-700 dark:text-primary-300'}>{value}</dd>
</motion.div>
```
- A `<div>` wrapping each `<dt>`/`<dd>` pair inside `<dl>` is valid HTML.
- No hover or focus styles: tiles are not interactive.

### 5.4 Light and dark
| Element | Light | Dark |
|---|---|---|
| Section background | `surface` #F5F6F7 (inherited) | #0E1620 |
| Divider | `border` #D9DEE3 | #2A3847 |
| Eyebrow | `accent-fg` #086B6B | #5FD4D0 |
| h2, lead, currently text | `fg` #1D2D3E | #EAECEE |
| Bio body | `fg-muted` #475E75 | #A9B4BE |
| Currently dot | `accent-500` (decorative) | same |
| Tile | `surface-raised` #FFF, `border`, `shadow-raised` | #16212E, #2A3847, dark elevation |
| Tile label | `fg-muted` | `fg-muted` |
| Number value | `primary-700` #005AC4 | `primary-300` #75B6FF |
| Text value | `fg` | `fg` |
| Chip | `primary-800` on `primary-50`, border `primary-600/25` | `primary-200` on `primary-950/40`, border `primary-400/30` |

### 5.5 Contrast (checked in M3)
| Pair | Light | Dark |
|---|---|---|
| Eyebrow `accent-fg` on `surface` | ≈ 6.1:1 | ≈ 10:1 |
| Bio `fg-muted` on `surface` | ≈ 6.2:1 | ≈ 8.6:1 |
| Tile label `fg-muted` on `surface-raised` | ≈ 6.6:1 | ≈ 8:1 |
| Number value `primary-700` on #FFF (large text) | ≈ 6.9:1 | `primary-300` on #16212E ≈ 7.5:1 |
| Chip `primary-800` on `primary-50` | ≈ 8:1 | `primary-200` on tinted dark ≈ 10:1 |

All text meets 4.5:1. The divider, tile borders and the dot are decorative and carry no information.

---

## 6. Motion

All variants come from `src/lib/motion.js`; nothing is added to it and no timing is hard-coded. One scroll reveal for the whole section (the frontend-design "one moment" principle): no per-tile hover motion, no count-up.

### 6.1 Structure
- Outer: `motion.div` `variants={stagger()}` (0.08s step), `initial="hidden"`, `whileInView="show"`, `viewport={revealViewport}` (`once: true, amount: 0.2`). It animates once and never replays on scroll up.
- Direct variant children (registered in DOM order through plain `div`s): eyebrow, h2 (from `SectionHeading`), bio × 3, currently, the `<dl>`, the focus block.
- `<dl>`: nested `stagger(0.08)`, tiles use `scaleIn`.
- Focus block: nested `stagger(0.04)`, the h3 and each chip use `fadeIn`.

### 6.2 Timeline (from the moment 20% of the reveal wrapper is in view)
| # | Element | Variant | Starts | Ends |
|---|---|---|---|---|
| 1 | Eyebrow | `fadeUp` (0.6s) | 0.00s | 0.60s |
| 2 | h2 | `fadeUp` | 0.08s | 0.68s |
| 3–5 | Bio paragraphs | `fadeUp` | 0.16 / 0.24 / 0.32s | up to 0.92s |
| 6 | Currently (if present) | `fadeUp` | 0.40s | 1.00s |
| 7 | Tiles 1–3 | `scaleIn` (0.3s) | 0.48 / 0.56 / 0.64s | 0.94s |
| 8 | Focus h3 + 5 chips | `fadeIn` (0.3s) | 0.56s … 0.76s | **1.06s** |

The whole reveal finishes in about 1.1s. Animated elements: at most 17 (≤ 20, skill rule 7). Only `opacity`, `y` and `scale` animate. Fewer bio paragraphs or no currently line shift later items earlier.

### 6.3 Reduced motion
`MotionConfig reducedMotion="user"` (already in `App`) disables the `y` and `scale` transforms, so items only fade in. No content depends on transforms. Nothing loops in this section.

### 6.4 Layout stability
Initial states change only `opacity`, `y` and `scale` (transforms), which do not affect layout. Target CLS = 0.

### 6.5 Test note (jsdom)
`src/test/setup.js` installs an `IntersectionObserver` that never reports an intersection, so `whileInView` never fires and About content stays at the `hidden` variant (inline `opacity: 0`) in tests. **Assert presence (`toBeInTheDocument`, text, attributes), never `toBeVisible`.** If a visibility test is ever needed, stub `IntersectionObserver` per test.

---

## 7. Accessibility

- **Landmark:** `<section id="about" aria-labelledby="about-heading">` exposes a `region` named by the h2 title.
- **Headings:** exactly one `<h2>` (the title, `id="about-heading"`); two `<h3>`: "At a glance" (visually hidden with `sr-only`, labels the tiles) and "Focus areas" (visible). No `<h1>` (the page keeps the Hero's single h1). The eyebrow is a `<p>`, not a heading.
- **Facts:** a `<dl aria-labelledby="about-facts-heading">`; each tile is a `<dt>` label followed by its `<dd>` value, so screen readers read "Years of experience, 7+".
- **Focus areas:** `<ul aria-labelledby="about-focus-heading">` with one `<li>` per area.
- **Decorative:** the divider wrapper and the currently dot are `aria-hidden="true"`.
- **Images:** none (no `<img>`, no `role="img"`, no `<svg>`).
- **Focus order and keyboard:** the section has no focusable elements; Tab moves from the Hero's last control straight to the Footer. Nothing traps focus.
- **Anchor target:** `#about` gets `scroll-margin-top: var(--nav-height)` from the global `[id]` rule; with bug 4 fixed the bar stays visible on arrival.
- **Contrast:** §5.5. **Motion:** §6.3.

---

## 8. Acceptance criteria

The tester writes at least one test per item. Manual checks (M1–M9) are listed separately.

Test notes:
- About content is at `opacity: 0` in jsdom (§6.5): use `toBeInTheDocument`, never `toBeVisible`.
- Reset between tests as the navbar spec does (`localStorage.clear()`, `document.documentElement.className = ''`, `vi.unstubAllGlobals()`, `vi.useRealTimers()`, `vi.restoreAllMocks()`).
- Bug 4 tests copy the motion mock from `useHideOnScroll.test.js` (`h = vi.hoisted(() => ({ y: 0, cb: null }))`, mocked `useScroll` / `useMotionValueEvent`, `scrollTo(y)` helper) and use fake timers.
- Set the hash with `window.history.replaceState(null, '', '#about')` (no `hashchange` fires) and reset it in `afterEach` with `window.history.replaceState(null, '', '/')`.
- Stub `document.readyState` with `Object.defineProperty(document, 'readyState', { configurable: true, get: () => 'loading' })` and remove the stub in `afterEach` with `delete document.readyState`.
- Fire events with `window.dispatchEvent(new Event('hashchange'))` and `window.dispatchEvent(new Event('load'))`, wrapped in `act`.

### Data (`src/data/about.test.js`)
1. The default export has exactly the keys `heading`, `bio`, `currently`, `stats`, `focusAreas`, `labels`. `heading.title` is a non-empty string; `heading.eyebrow` is a string (non-empty today); `labels.facts` and `labels.focus` are non-empty strings.
2. `bio` has 2 or 3 entries, each a non-empty trimmed string; no entry equals `profile.pitch`; no entry contains the string `` `${profile.yearsOfExperience} years` `` (the number is not duplicated).
3. `currently` is a string (may be empty).
4. `stats` has 3 entries with unique ids, in order `years`, `apps`, `location`. Each has a non-empty `label` and exactly one of `value` (non-empty string) or `source`. Every `source` is `'yearsOfExperience'` or `'location'` and is a key of `profile`. `years` has `source: 'yearsOfExperience'` and no `value`; `location` has `source: 'location'`, no `value` and `kind: 'text'`; `apps` has label `'Fiori apps delivered'` and a `value`. Any `kind` present is `'number'` or `'text'`.
5. `focusAreas` has 3–6 unique, non-empty strings. The file source starts with `// DUMMY CONTENT`, contains `TODO(user)`, contains `export default`, has no `import` statement and no JSX.

### SectionHeading (`src/components/ui/SectionHeading.test.jsx`)
6. With `id="x-heading" eyebrow="Skills" title="What I work with" intro="Short intro."`, it renders one `level: 2` heading named "What I work with" with `id="x-heading"`; a `<p>` with text "Skills" comes before the h2 in DOM order and a `<p>` with text "Short intro." comes after it.
7. Without `eyebrow` (and with `eyebrow=""`) no eyebrow paragraph renders; without `intro`, with `intro=""` and with `intro={null}` no intro paragraph renders. In each case the root contains only the elements that are present (the h2 is always there).
8. Default alignment: the root has `data-align="left"` and class `text-left`. With `align="center"` it has `data-align="center"` and classes `text-center` and `mx-auto`. With `align="bogus"` it behaves as left.
9. `className="md:col-span-12"` is added to the root's class list without removing the alignment class.
10. The h2 has class `text-h2` and `font-display`; the eyebrow has class `text-accent-fg` and has no `uppercase` class and no `tracking-widest` / `tracking-[` class.
11. Rendered on its own (no motion ancestor), the h2's inline `style.opacity` is not `'0'`. Rendered inside `<motion.div variants={stagger()} initial="hidden" animate="hidden">`, the h2's inline `style.opacity` is `'0'` (it joins the parent's variants).
12. The module's only export is the default (import `* as mod` and check `Object.keys(mod)` equals `['default']`), and rendering logs nothing through `console.error`.

### About (`src/sections/About.test.jsx`)
13. `<About />` renders a `section` with `id="about"` and `aria-labelledby="about-heading"`, exposed as `getByRole('region', { name: about.heading.title })`.
14. Inside the section there is exactly one `level: 2` heading (the title, `id="about-heading"`), no `level: 1` heading, and exactly two `level: 3` headings named `labels.facts` and `labels.focus` in that order. The facts h3 has class `sr-only`; the focus h3 does not.
15. The eyebrow text `about.heading.eyebrow` is rendered in a `<p>` that precedes the h2.
16. The bio renders `about.bio.length` paragraphs with the exact texts in order; the first has class `text-fg`, the others `text-fg-muted`.
17. The currently line (`[data-testid="about-currently"]`) contains the exact `about.currently` text and an `aria-hidden="true"` dot element. With `about={{ ...about, currently: '' }}` and with `currently: '   '` there is no `[data-testid="about-currently"]`.
18. The section contains exactly one `<dl>`, with `aria-labelledby="about-facts-heading"`, and 3 `[data-testid="about-fact"]` tiles in data order (`data-stat-id` = `years`, `apps`, `location`). Each tile contains one `<dt>` followed by one `<dd>`, with the `<dt>` text equal to the stat label.
19. With default data: the `years` tile's `<dd>` text is `` `${profile.yearsOfExperience}+` `` (`7+`), the `apps` tile's is `40+`, and the `location` tile's is `profile.location`.
20. Values are read from the `profile` prop, not copied: with `profile={{ ...profile, yearsOfExperience: 12, location: 'Pune, India' }}`, the tiles show `12+` and `Pune, India`.
21. A stat whose resolved value is empty is skipped: with `profile={{ ...profile, location: '' }}` there are 2 tiles (no `location`), and with `yearsOfExperience: undefined` there is no `years` tile. In neither case does the section's text contain `undefined` or `null`.
22. The `location` tile has `data-kind="text"` and the class `col-span-2`; the `years` and `apps` tiles have `data-kind="number"` and no `col-span-2` class. The number `<dd>`s have class `text-primary-700`.
23. A list named `labels.focus` (`getByRole('list', { name: 'Focus areas' })`) contains `about.focusAreas.length` list items with the exact texts in order (today SAPUI5, Fiori Elements, SAP BTP, CAP, OData).
24. The section contains no `img` element, no `[role="img"]`, no `svg`, no link and no button (no focusable elements).
25. `[data-testid="about-divider"]` exists inside the section before the reveal wrapper, has `aria-hidden="true"`, and contains no text.
26. Motion wiring: `[data-testid="about-reveal"]` exists; in jsdom (observer never fires) the h2, the first bio paragraph and the first tile have inline `style.opacity === '0'` (they are hidden-variant children of the reveal). The source text of `About.jsx` imports from `../lib/motion.js`, contains `whileInView` and `revealViewport`, and contains no `duration:` and no `transition={{`.
27. `<About />` with no props renders the content of `about.js` and `profile.js` (title, first bio paragraph, `7+`), and passing a custom `about` prop with a different title renders that title instead. Rendering logs nothing through `console.error`.

### About under reduced motion (`src/sections/About.reduced.test.jsx`)
28. Rendered inside `<MotionConfig reducedMotion="always">`, the title, every bio paragraph, the currently line, all 3 tiles and all 5 chips are in the document, and nothing is logged through `console.error`.

### Registry and App integration (`src/App.about.test.jsx`, plus one edit)
29. `sections.map((s) => s.id)` equals `['home', 'about']`, and the `about` entry's `Component` is the default export of `src/sections/About.jsx`.
30. In `<App />`, `main.children[0]` is `section#home` and `main.children[1]` is `section#about`; the page has exactly one `level: 1` heading (named `profile.name`) and exactly one `level: 2` heading (named `about.heading.title`).
31. The Primary nav contains a link named "About" with `href="#about"`, and rendering `<App />` logs nothing through `console.error`.
32. `App.layout.test.jsx` test 54 is updated (and only test 54): the Primary nav's link names are exactly `['Home', 'About']` in that order, and the page still has no link named "Contact". Its title is changed to match. No other test in that file changes.

### Bug 4: pin on hash navigation (`src/hooks/useHideOnScroll.hash.test.js`, motion mocked, fake timers)
33. **hashchange pins:** mounted with no hash at `y = 0`; after dispatching `hashchange`, scrolling 0 → 600 keeps `hidden: false`. After advancing `PIN_IDLE_MS` with no scroll, scrolling 600 → 700 gives `hidden: true` (anchor reset to the arrival point).
34. **Mount with a hash pins:** with the hash `#about` set before render, scrolling 0 → 600 keeps `hidden: false`; after `PIN_IDLE_MS` idle, scrolling 600 → 700 hides. With `h.y = 500` and the hash set, the initial result is still `{ hidden: false, scrolled: true }`.
35. **No pin without a real hash:** mounted with no hash, and separately with the hash `'#'` (`replaceState(null, '', '/#')`), scrolling 0 → 600 gives `hidden: true` immediately.
36. **Load pin, once:** with hash `#about` and `readyState` stubbed to `'loading'`: mount, advance `PIN_MAX_MS` (mount pin ends), scroll 0 → 300 → `hidden: true`; dispatching `load` makes `hidden: false`; advance `PIN_MAX_MS`, scroll 300 → 600 → `hidden: true`; dispatching `load` again leaves `hidden: true` (the listener ran once).
37. **No load listener when not needed:** with `readyState` `'complete'` and hash `#about`, and with `readyState` `'loading'` and no hash, `window.addEventListener` (spy) is never called with `'load'`, and after hiding the bar by scrolling, dispatching `load` leaves `hidden: true`.
38. **Cleanup:** on unmount, `window.removeEventListener` is called with `'hashchange'` and with `'load'`, each with the same function that was passed to `addEventListener` (when a `load` listener was added). After unmount, dispatching `hashchange` and `load` and advancing timers by `PIN_MAX_MS + 100` leaves `vi.getTimerCount() === 0` and logs nothing through `console.error` or `console.warn`.

### Gate
39. `npm run test:run` is fully green with every pre-existing test file unchanged except test 54 in `App.layout.test.jsx` (in particular `useHideOnScroll.test.js`, `motion.test.js`, `motion.nav.test.js`, `data.gaps.test.js`, `foundation.test.js`, `App.test.jsx`, `App.motion.test.jsx`, `Navbar.test.jsx` and `MobileMenu.test.jsx` pass as they are); `npm run lint` and `npm run build` are green; `git diff` shows no change to `profile.js`, `navigation.js`, `motion.js`, `index.css`, `App.jsx` or `Navbar.jsx`.

### Manual browser checks
- **M1 Layout** at 360 / 640 / 768 / 1280: 360 stacks heading, bio, currently, tiles (2 + wide), chips; 640 shows 3 tiles in a row; 768 and 1280 show bio left (7 cols) and tiles + chips right (5 cols). No horizontal overflow; chips wrap cleanly; the divider aligns with the text column; the About title lines up with the Hero name.
- **M2 Launchpad look:** tiles read as Launchpad KPI tiles (label top, value bottom-left), not as a stats banner; nothing lifts on hover.
- **M3 Contrast** in light and dark: eyebrow, bio, tile labels and values, chips meet §5.5 (DevTools contrast picker).
- **M4 Reveal:** scrolling to About reveals heading → bio → currently → tiles → chips in about 1.1s; scrolling away and back does not replay it. Loading `/#about` directly reveals it immediately.
- **M5 Reduced motion** (OS setting on): items only fade, with no slide or scale.
- **M6 Scroll-spy:** the About nav link gets the underline and `aria-current` while About is in view, and Home regains it at the top.
- **M7 Bug 4 by hand** (Chrome, Firefox and, if available, Safari): click About in the bar; Back to `#home`; Forward to `#about`; reload `/#about`; open `/#about` in a new tab. Each time the bar stays visible on arrival with no 64px gap above the About content, and a fresh small scroll down hides it as before.
- **M8 Screen reader** (NVDA or VoiceOver): region "Turning SAP processes into apps people enjoy"; heading navigation finds the h2 and the two h3s; tiles read as term/definition pairs; the chip list announces "Focus areas, list, 5 items".
- **M9 Lighthouse** (mobile, production build): CLS = 0; no accessibility regressions from 5.1/4.1.

---

## 9. Out of scope

- **Reload without a hash:** browser scroll restoration on reload (no hash) can still hide the bar on the first restored jump. It is harmless (no target heading; the bar returns on scroll up) and is not handled here.
- A tinted section band (`bg-surface-muted`); a second photo or illustration.
- Deriving focus areas from `skills.js` (the chips are a curated summary; 5.3 shows the full inventory).
- A separate `StatTile.jsx` (the tile stays local to `About.jsx`; extract it if a later section needs it).
- Count-up or other number animation, hover effects on tiles, new motion tokens.
- Real content (bio, apps count, focus list, wording): dummy until the user supplies it.
- Review follow-ups 1–3 and the Step 6 nits (`anchorY` re-renders, skip link `inert`).
- Changes to `profile.js`, `navigation.js`, `Navbar.jsx`, `App.jsx`, `index.css`, `motion.js`, or any existing test other than `App.layout.test.jsx` test 54; E2E and visual-regression tests.
