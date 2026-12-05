# Spec: Hero section (Progress item 5.1)

Source plan: `docs/plans/hero-section.md`. Builds on `docs/plans/foundation.md` (tokens, fonts, `motion.js`, `profile.js`, `socials.js`). If `docs/specs/foundation.md` names something differently from the foundation plan, the foundation spec wins for shared files. The Hero only depends on the field names and shapes listed below.

Resolved open questions (from the user):
1. The anchor id is `home`.
2. The photo uses an organic blob mask that drifts slowly, with a brand gradient halo behind it. It is static under reduced motion and never starts fully transparent.
3. The background uses the brand colours (primary blue, accent teal).
4. The Hero shows a row of social icon links from `src/data/socials.js`.
5. All content is dummy and comes from `src/data`.

---

## 1. Summary

The first screen of the one-page portfolio: `<section id="home">`, full viewport height (`min-h-svh`), the first child of `<main>`. It shows, in reading order:

1. an optional availability badge ("Open to new Fiori projects")
2. the name as the page's only `<h1>`
3. the role ("SAP UI5 / Fiori Consultant")
4. a 1–2 sentence pitch
5. an actions group: primary CTA "View Projects" (`#projects`), secondary CTA "Download Resume" (`resumeUrl`, `download`), then a row of social icon links
6. the portrait in a blob mask with a gradient halo

### Design direction (why it looks like this)
The subject is an SAP Fiori consultant, and the Fiori world is a calm, grid-based enterprise canvas: the Launchpad's tile grid, Horizon blue, quiet surfaces. The Hero borrows that vocabulary instead of a generic gradient-hero kit:

- **One bold element: the portrait.** An asymmetric organic blob, cut out of the photo, sits on a blue-to-teal halo. The blob and the halo rotate slowly at different rates, so the silhouette and the visible ring thickness keep changing. This is the memorable element. Everything else stays quiet.
- **The background is a "launchpad canvas".** It has a faint static dot grid (the Fiori 8px rhythm, scaled up to 24px), two very soft drifting colour fields, and on desktop three outline "tiles" floating near the portrait. The tiles are a nod to Launchpad tiles, not decoration for its own sake.
- **Type does the work on the left.** The name is set large in Sora with tight tracking. The role sits under it in the same family at a much smaller size, coloured primary across the whole line. Body text is Inter.
- **Left-aligned at every breakpoint.** A centred hero is the template default, and left alignment reads like a document, which suits an enterprise consultant.

Defaults rejected on review: a centred stack with a round avatar; an all-caps eyebrow above the name; a stats row ("7+ years · 40 apps"); one accented word in the name; a pulsing "available" dot; a `→` appended to CTA labels; a middle-dot meta line. The badge dot is static.

---

## 2. Files

All paths are relative to `vite-project/`.

| File | Action | Purpose |
|---|---|---|
| `src/lib/motion.js` | change (append only) | Add `heroSequence`, `photoIn`, `floatLoop`. Do not change the existing skill tokens. |
| `src/lib/motion.test.js` | create | Token tests (AC 27–30) |
| `src/data/profile.js` | change (if needed) | Add the optional `availability` field. All other Hero fields come from the foundation work. |
| `src/components/ui/Button.jsx` | create | Reusable button or link with motion micro-interactions |
| `src/components/ui/Button.test.jsx` | create | AC 31–38 |
| `src/components/ui/SocialLinks.jsx` | create | Icon link row, shared with Navbar (4.1) and Footer (4.2) later |
| `src/components/ui/SocialLinks.test.jsx` | create | AC 39–41 |
| `src/components/ui/BlobPortrait.jsx` | create | Blob-masked photo, halo, glow, initials fallback |
| `src/components/ui/HeroBackground.jsx` | create | Decorative animated background |
| `src/sections/Hero.jsx` | create | The section. It only renders data. |
| `src/sections/Hero.test.jsx` | create | AC 1–26 |
| `src/App.jsx` | change | Render `<Hero />` as the first child of `<main id="main">`. Remove the foundation placeholder `<h1>`. |
| `src/App.test.jsx` | change (extend, don't delete) | AC 42 |

No new npm dependencies. `motion` and `react-icons` come from the foundation work.

---

## 3. Data shape

### `src/data/profile.js` (default export, object)
Fields the Hero reads:

| Field | Type | Required | Hero use |
|---|---|---|---|
| `name` | string | yes | `<h1>`, initials fallback, resume download filename |
| `role` | string | yes | Role line |
| `pitch` | string | yes | Pitch paragraph (1–2 sentences, 30 words or fewer) |
| `photo` | string \| null | yes (may be `null`) | `<img src>`; when `null` or empty, show the initials fallback |
| `photoAlt` | string | yes when `photo` is set | `<img alt>`; must not be empty |
| `resumeUrl` | string | yes | Secondary CTA `href` |
| `cta.projects` | string | yes | Primary CTA label |
| `cta.resume` | string | yes | Secondary CTA label |
| `availability` | string \| null | **no** (new, optional) | Badge text; the badge is hidden when the value is missing, `null` or `''` |

Other foundation fields (`tagline`, `location`, `email`, `yearsOfExperience`) are **not** used by the Hero.

```js
// DUMMY CONTENT — replace with real info
const profile = {
  name: 'Alex Morgan',
  role: 'SAP UI5 / Fiori Consultant',
  tagline: '…',
  pitch:
    'I design and build SAPUI5 and Fiori apps that make approvals, maintenance and reporting quick for the people who use them every day.',
  location: 'Remote · Europe',
  email: 'alex.morgan@example.com',
  yearsOfExperience: 7,
  photo: '/images/profile-placeholder.svg',
  photoAlt: 'Portrait of Alex Morgan smiling, in a navy jacket against a light wall',
  resumeUrl: '/resume.pdf',
  cta: { projects: 'View Projects', resume: 'Download Resume' },
  availability: 'Open to new Fiori projects', // optional; null hides the badge
}
export default profile
```

### `src/data/socials.js` (array)
`{ id: string, label: string, href: string, icon: string }[]`, where `icon` is a react-icons export name. The export style (default or named) follows the foundation spec. The Hero imports whichever one it defines.

```js
// DUMMY CONTENT — replace with real info
const socials = [
  { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/example', icon: 'FaLinkedin' },
  { id: 'github', label: 'GitHub', href: 'https://github.com/example', icon: 'FaGithub' },
  { id: 'sap-community', label: 'SAP Community', href: 'https://community.sap.com/example', icon: 'SiSap' },
  { id: 'email', label: 'Email', href: 'mailto:alex.morgan@example.com', icon: 'FaEnvelope' },
]
export default socials
```

### Derived values (computed in `Hero.jsx`, not stored)
- `initials`: the first letter of the first word plus the first letter of the last word of `name`, upper-cased (`'Alex Morgan'` gives `'AM'`; a one-word name gives one letter).
- `resumeFileName`: `` `${name.trim().split(/\s+/).join('-')}-Resume.pdf` `` (gives `'Alex-Morgan-Resume.pdf'`).

---

## 4. Component API

### `Hero` (`src/sections/Hero.jsx`, default export)
| Prop | Type | Required | Default |
|---|---|---|---|
| `profile` | object (shape in §3) | no | the default import from `src/data/profile.js` |
| `socials` | array (shape in §3) | no | the import from `src/data/socials.js` |

These props exist so tests can inject variants (no badge, `photo: null`). `App.jsx` renders `<Hero />` with no props.

### `Button` (`src/components/ui/Button.jsx`, default export)
| Prop | Type | Required | Default | Notes |
|---|---|---|---|---|
| `children` | node | yes | — | The visible label, which is also the accessible name |
| `variant` | `'primary' \| 'secondary'` | no | `'primary'` | Rendered as `data-variant` on the root element |
| `size` | `'md' \| 'lg'` | no | `'md'` | `md` = `h-11 px-5 text-[0.9375rem]`, `lg` = `h-12 px-6 text-base`. The Hero uses `lg`. |
| `href` | string | no | — | When set, the root is `motion.a`; otherwise `motion.button` |
| `type` | `'button' \| 'submit' \| 'reset'` | no | `'button'` | Only applied to `<button>` |
| `download` | boolean \| string | no | — | Only on anchors. `true` renders `download=""`; a string renders `download="<string>"`. Ignored without `href`. |
| `external` | boolean | no | `false` | Only on anchors: `target="_blank" rel="noopener noreferrer"` |
| `icon` | React component | no | — | Rendered as `<Icon aria-hidden="true" focusable="false" className="size-[1.125em] shrink-0" />` |
| `iconPosition` | `'start' \| 'end'` | no | `'start'` | |
| `className` | string | no | `''` | Appended after the internal classes |
| `...rest` | any | no | — | Forwarded to the root (`onClick`, `aria-*`, `data-*`, `disabled` for buttons) |

Motion on the root: `whileHover={{ y: -2 }}`, `whileTap={{ scale: 0.97 }}`, `transition={ease.spring}` (imported from `src/lib/motion.js`).

Shared classes: `inline-flex items-center justify-center gap-2 rounded-xl font-sans font-semibold leading-none whitespace-nowrap select-none transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 dark:focus-visible:outline-primary-400 disabled:opacity-50 disabled:pointer-events-none`. Never use `outline-none` without a focus-visible replacement.

| Variant | Light | Dark |
|---|---|---|
| primary | `bg-primary-600 text-white hover:bg-primary-700 shadow-[0_1px_0_rgb(255_255_255/0.15)_inset]` | same background and text (white on `#0070F2` is about 4.6:1; don't lighten it in dark mode) |
| secondary | `bg-surface-raised text-fg border border-border hover:border-primary-600/60 hover:text-primary-700` | `dark:hover:border-primary-400/60 dark:hover:text-primary-300` |

### `SocialLinks` (`src/components/ui/SocialLinks.jsx`, default export)
| Prop | Type | Required | Default |
|---|---|---|---|
| `items` | `{ id, label, href, icon }[]` | yes | — |
| `label` | string | no | `'Social profiles'` (the `aria-label` on the `<ul>`) |
| `className` | string | no | `''` |

- Renders `<ul aria-label={label} className="flex items-center gap-1">` with one `<li>` per item, in data order.
- Each link is `<a href={href}>` with class `inline-flex size-11 items-center justify-center rounded-full text-fg-muted transition-colors duration-150 hover:bg-primary-600/10 hover:text-primary-700 dark:hover:bg-primary-400/10 dark:hover:text-primary-300` plus the focus-visible outline classes from Button. The 44×44 hit area is required.
- Icon map, local to the file: `{ FaLinkedin, FaGithub, FaEnvelope }` from `react-icons/fa` and `SiSap` from `react-icons/si` (fall back to `FaUsers` if `SiSap` is not exported). An unknown name renders `FaLink`. Icons are `size-5` with `aria-hidden="true" focusable="false"`.
- When `href` starts with `http://` or `https://`, the link gets `target="_blank" rel="noopener noreferrer"` and `aria-label={`${label} (opens in a new tab)`}`.
- Other links (`mailto:`, `#`) get no `target` and `aria-label={label}`.
- No motion. Hover uses a CSS transition, per the skill ("Don't reach for `motion` when a CSS transition is enough").

### `BlobPortrait` (`src/components/ui/BlobPortrait.jsx`, default export)
| Prop | Type | Required | Default |
|---|---|---|---|
| `src` | string \| null | no | `null` |
| `alt` | string | yes when `src` is set | — |
| `initials` | string | yes | — |
| `fallbackLabel` | string | yes | — (the Hero passes `profile.name`) |
| `className` | string | no | `''` (sizes the square box) |

Behaviour is described in §5 and §6. Root: `<div data-testid="hero-portrait" data-animated={String(!reduce)} className="relative aspect-square …">`.

### `HeroBackground` (`src/components/ui/HeroBackground.jsx`, default export)
No props. Root: `<div data-testid="hero-background" data-animated={String(!reduce)} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">`. It contains no text and nothing focusable.

`reduce` in both components is `useReducedMotion()` from `motion/react`, treated as `false` when it returns `null`.

---

## 5. Layout and visual

### Section skeleton (`Hero.jsx`)
```jsx
<section id="home" aria-labelledby="hero-heading"
  className="relative isolate flex min-h-svh items-center overflow-hidden pt-[var(--nav-height)]">
  <HeroBackground />
  <motion.div variants={heroSequence} initial="hidden" animate="show"
    className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-y-10 px-5 py-14 sm:px-8 md:grid-cols-12 md:gap-x-10 md:py-20 lg:gap-x-16 lg:px-8">
    <div className="md:col-span-7">                      {/* text column (plain div) */}
      {badge && <motion.p variants={fadeUp}>…</motion.p>}
      <motion.h1 id="hero-heading" variants={fadeUp}>…</motion.h1>
      <motion.p variants={fadeUp}>{role}</motion.p>
      <motion.p variants={fadeUp}>{pitch}</motion.p>
      <motion.div variants={fadeUp}> CTA row + SocialLinks </motion.div>
    </div>
    <motion.div variants={photoIn} className="order-first md:order-none md:col-span-5 md:justify-self-end">
      <BlobPortrait … />
    </motion.div>
  </motion.div>
</section>
```
- In the DOM, the text column comes first and the portrait second. That gives screen readers and the stagger the order name → … → photo.
- **On mobile and small tablets (< 768px) the photo is shown first** (`order-first`): a profile-card reading order that keeps the signature portrait above the fold. From `md` it moves to the right column (`md:order-none`). The photo is not focusable, so changing its visual order does not affect focus order.
- `isolate` on the section keeps the `-z-10` background inside the section's stacking context. `overflow-hidden` stops the halo, glow and background fields from causing horizontal scroll.
- `pt-[var(--nav-height)]` reserves room for the future fixed navbar. `scroll-margin-top` comes from the foundation base layer.

### Breakpoints
| | Mobile < 640 | Tablet 640–767 | Tablet 768–1024 (`md`) | Desktop > 1024 (`lg`) |
|---|---|---|---|---|
| Columns | 1, photo first | 1, photo first | 12-col grid: text 7, photo 5 | same as `md` |
| Portrait box | `w-44` (176px) | `sm:w-56` (224px) | `md:w-full md:max-w-[20rem]` | `lg:max-w-[26rem]` (416px) |
| Name size | `text-[2.75rem]` (44px) | `sm:text-[3.5rem]` (56px) | 56px | `lg:text-[4.75rem]` (76px) |
| Role size | `text-xl` (20px) | `sm:text-2xl` (24px) | 24px | `lg:text-[1.75rem]` (28px) |
| Pitch size | `text-[1.0625rem]/[1.65]` | `sm:text-lg/[1.7]` | same | same |
| CTA layout | `flex flex-wrap gap-3`; each button is full width when wrapped (`basis-full min-[400px]:basis-auto`) | inline row | inline row | inline row |
| Background tiles | hidden | hidden | hidden | `lg:block` |
| Background fields | 280px / 240px | 360px / 300px | 440px / 360px | 560px / 440px |

Check at 360px wide: no horizontal scroll, and the name, role and both CTAs fit within a 360×740 viewport.

### Type
| Element | Classes (all breakpoints, plus the sizes above) |
|---|---|
| Name `<h1>` | `font-display font-semibold tracking-[-0.035em] leading-[1.02] text-balance text-fg` |
| Role `<p>` | `mt-4 lg:mt-5 font-display font-medium tracking-[-0.01em] text-primary-700 dark:text-primary-300` |
| Pitch `<p>` | `mt-5 lg:mt-6 max-w-[36rem] font-sans text-fg-muted text-pretty` (about 60 characters per line) |
| Actions group | `mt-8 lg:mt-10`. The CTA row comes first, then `SocialLinks` with `mt-6`. |

The name is not split or highlighted. The role is coloured as a whole line, never as a single word.

### Availability badge
`<motion.p variants={fadeUp} className="mb-6 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium">`, with:
- light: `border-accent-600/30 bg-accent-50 text-accent-800`
- dark: `dark:border-accent-400/30 dark:bg-accent-950/40 dark:text-accent-200`
- a leading dot `<span aria-hidden="true" className="size-2 rounded-full bg-accent-500" />`. The dot is static, with no pulse.
- the text is the plain string, in sentence case (no all caps).

### CTAs
```jsx
<Button href="#projects" size="lg">{cta.projects}</Button>
<Button href={resumeUrl} download={resumeFileName} variant="secondary" size="lg" icon={FiDownload}>{cta.resume}</Button>
```
`FiDownload` comes from `react-icons/fi`. Here the icon tells the user what happens (a file downloads), so it is functional. There is no trailing arrow on "View Projects".

### Portrait (`BlobPortrait`)
Layers, back to front, inside a `relative aspect-square` box:

1. **Glow**: `absolute -inset-[12%] rounded-full bg-linear-to-br from-primary-500/35 to-accent-400/35 blur-3xl`; in dark mode `dark:from-primary-500/30 dark:to-accent-400/25`. Static (no animation).
2. **Halo**: `absolute -inset-[5%] bg-linear-to-br from-primary-500 via-primary-400 to-accent-400 opacity-90 dark:opacity-80`, clipped with `style={{ clipPath: 'url(#hero-blob)' }}`. It rotates (see §6).
3. **Frame**: `absolute inset-0 overflow-hidden bg-surface-raised`, clipped with the same `url(#hero-blob)`. It rotates. Inside it, the **image layer** (`absolute inset-0`) counter-rotates by the same amount, so the photo stays upright while the outline turns.
4. **Image**: `<img src={src} alt={alt} width={800} height={800} fetchPriority="high" loading="eager" decoding="async" className="size-full object-cover" draggable={false} />`.
5. **Fallback** (when `src` is falsy): instead of the `<img>`, `<div role="img" aria-label={fallbackLabel} className="flex size-full items-center justify-center bg-linear-to-br from-primary-100 to-accent-100 dark:from-primary-900 dark:to-accent-900">` containing `<span aria-hidden="true" className="font-display text-6xl font-semibold tracking-tight text-primary-700 dark:text-primary-200">{initials}</span>`. It has the same box and the same blob clip.

Clip definition, rendered once inside `BlobPortrait`:
```jsx
<svg width="0" height="0" aria-hidden="true" focusable="false" className="absolute">
  <defs>
    <clipPath id="hero-blob" clipPathUnits="objectBoundingBox">
      <path d="M0.97,0.5 C0.97,0.668 0.84,0.789 0.71,0.864 C0.58,0.939 0.412,0.98 0.27,0.898 C0.128,0.816 0.07,0.654 0.07,0.5 C0.07,0.346 0.12,0.177 0.265,0.093 C0.41,0.009 0.578,0.072 0.705,0.145 C0.832,0.218 0.97,0.332 0.97,0.5 Z" />
    </clipPath>
  </defs>
</svg>
```
The path is asymmetric, with radii from 0.41 to 0.47, and stays inside the circle inscribed in the unit square. This matters: because the image counter-rotates, the rotating clip must never uncover the square image's corners. The implementer may tune the path but must keep every point within 0.5 of (0.5, 0.5). The id `hero-blob` is fixed because the Hero renders once.

Contrast: the halo and glow never sit behind text. On mobile the portrait is above the text, and from `md` it is in its own column.

### Background (`HeroBackground`)
| Layer | Desktop placement | Visual | Light | Dark |
|---|---|---|---|---|
| Dot grid (static) | `absolute inset-0` | `bg-[radial-gradient(var(--color-primary-500)_1px,transparent_1px)] bg-size-[24px_24px]`, masked with `[mask-image:radial-gradient(ellipse_at_70%_40%,black,transparent_70%)]` | `opacity-[0.14]` | `dark:opacity-[0.10]` |
| Field A (primary) | top `-10%`, right `-8%`, behind the portrait | `rounded-full bg-primary-400 blur-3xl` | `opacity-[0.22]` | `dark:opacity-[0.18]` |
| Field B (accent) | bottom `-12%`, left `30%` | `rounded-full bg-accent-400 blur-3xl` | `opacity-[0.18]` | `dark:opacity-[0.14]` |
| Tiles × 3 (`lg` only) | around the portrait column: top 18% right 38%; bottom 20% right 6%; top 62% right 44% | `rounded-2xl border` at sizes 72px, 56px and 40px; borders `border-primary-500/25`, `border-accent-500/30`, `border-primary-500/20`; no fill | as listed | `dark:` with the same alpha |

Hard limit: field opacity stays at or below 0.25. Body text (`text-fg`, `text-fg-muted`) must keep AA contrast (4.5:1) over the most tinted point behind the text column, in both themes.

---

## 6. Motion

All values are imported from `src/lib/motion.js`. No timing is hard-coded in components.

### Additions to `src/lib/motion.js` (append below the skill block)
```js
// Hero entrance: up to 6 children (badge, name, role, pitch, actions, photo).
// Budget: 0.1 + 5 × 0.08 + duration.slow (0.6) = 1.1s ≤ 1.2s
export const heroSequence = stagger(0.08, 0.1);

// Photo entrance: never starts fully transparent (keeps it an LCP candidate from first paint).
export const photoIn = {
  hidden: { opacity: 0.4, scale: 0.92 },
  show: { opacity: 1, scale: 1, transition: { duration: duration.slow, ease: ease.out } },
};

// Transition for decorative background loops; duration clamped to 8–20s per the skill.
export const floatLoop = (seconds = 12, delay = 0) => ({
  duration: Math.min(20, Math.max(8, seconds)),
  delay,
  repeat: Infinity,
  repeatType: "mirror",
  ease: "easeInOut",
});
```

### Entrance choreography (on page load, `initial="hidden" animate="show"`, which is not scroll-triggered)
| # | Element | Variant | Starts | Duration | Ends |
|---|---|---|---|---|---|
| 1 | Badge (if present) | `fadeUp` | 0.10s | 0.6s | 0.70s |
| 2 | Name `<h1>` | `fadeUp` | 0.18s | 0.6s | 0.78s |
| 3 | Role | `fadeUp` | 0.26s | 0.6s | 0.86s |
| 4 | Pitch | `fadeUp` | 0.34s | 0.6s | 0.94s |
| 5 | Actions (CTAs and socials as one item) | `fadeUp` | 0.42s | 0.6s | 1.02s |
| 6 | Portrait wrapper | `photoIn` | 0.50s | 0.6s | **1.10s** |

Without the badge every later item starts 0.08s earlier, so the sequence ends at 1.02s. Either way it stays within the 1.2s limit. The stagger follows the skill's order (name → role → pitch → CTAs → image). The badge is a short prelude to that order. The text column is a plain `div`, and the variant children register in DOM order through it. The individual CTAs and social icons are **not** staggered separately, which keeps the number of animated elements small.

### Decorative loops (start immediately; `animate` is set only when `!reduce`)
| Element | Keyframes | Transition |
|---|---|---|
| Portrait frame | `rotate: [0, 90]` | `floatLoop(18)` |
| Portrait image layer (inside the frame) | `rotate: [0, -90]` | `floatLoop(18)` (must be identical to the frame's, so the photo stays upright) |
| Halo | `rotate: [0, -60]`, `scale: [1, 1.04]` | `floatLoop(14)` |
| Field A | `x: [0, 40]`, `y: [0, -30]`, `scale: [1, 1.08]` | `floatLoop(16)` |
| Field B | `x: [0, -30]`, `y: [0, 24]` | `floatLoop(19, 1)` |
| Tile 1 / 2 / 3 | `y: [0, -12]`, `rotate: [0, 4]` (tile 2: `rotate: [0, -3]`) | `floatLoop(10)`, `floatLoop(13, 0.5)`, `floatLoop(9, 1)` |

The frame and halo turn in opposite directions at different rates. With an asymmetric blob, this reads as a slow organic morph and as a ring whose thickness keeps changing, while animating only `transform`. This follows skill rule 1. Path `d` morphing and `border-radius` morphing are **not** allowed. Blur is static (`blur-3xl` classes), never animated. The loops run on 8 elements at most. Add `will-change` only if profiling shows a need.

### Micro-interactions
- `Button`: `whileHover={{ y: -2 }}` and `whileTap={{ scale: 0.97 }}` with `ease.spring`; colour changes use the Tailwind `transition-colors duration-150`.
- Social links: Tailwind colour and background transitions only, 150ms.

### Reduced motion
- `<MotionConfig reducedMotion="user">` (foundation) removes the `y` and `scale` parts of the entrance. The opacity fades still run on the same schedule, so all content is fully visible by 1.1s and nothing moves. The photo still starts at an opacity of 0.4.
- `HeroBackground` and `BlobPortrait` call `useReducedMotion()`. When it is `true`, they pass **no** `animate` prop to the loop layers. Those layers render static at their first keyframe (rotate 0, no offset), and the root has `data-animated="false"`.
- The Button hover lift and tap scale are disabled by `MotionConfig`. Colour feedback remains.
- Smooth scrolling to `#projects` is disabled by the foundation CSS (`prefers-reduced-motion: no-preference` guard).

### Layout stability
Initial states only use `opacity`, `y` and `scale`, so no layout size changes. The portrait box size comes from width classes plus `aspect-square`, and the `<img>` has `width`/`height`. The target is CLS = 0.

---

## 7. Accessibility

- **Landmarks and headings**: `<section id="home" aria-labelledby="hero-heading">` is exposed as a region named after the person. `<h1 id="hero-heading">` holds the name and is the only `<h1>` on the page. The role, pitch and badge are `<p>` elements, not headings.
- **Reading and focus order** (DOM order): badge text, name, role, pitch, "View Projects", "Download Resume", then the social links in data order, then the portrait. Tab stops in order: View Projects → Download Resume → each social link. Nothing else in the Hero is focusable (the background, clip SVG, glow, halo and portrait are not). There are no positive `tabIndex` values.
- **Keyboard**: the CTAs are real `<a href>` elements, so Enter activates them. "View Projects" moves to `#projects` (target from 5.5). "Download Resume" downloads the PDF. Focus is always visible through the `focus-visible` outline (primary-600 in light mode, primary-400 in dark), with `outline-offset-2`. Animations never block clicks or focus.
- **Names**: CTA names come from their visible text. Icon-only social links use `aria-label` (external ones end with "(opens in a new tab)"). All icons are `aria-hidden="true" focusable="false"`. The social list has `aria-label="Social profiles"`.
- **Images**: the `<img>` has `alt={photoAlt}` (never empty). The initials fallback is `role="img"` with `aria-label={name}`. The decorative layers are `aria-hidden`.
- **Contrast** (AA minimum, checked in both themes): name and pitch on the surface background; the role (primary-700 on `#F5F6F7` ≈ 6:1; primary-300 on `#0E1620` ≈ 8:1); white on primary-600 for the primary CTA (≈ 4.6:1, at 16px semibold); the badge (accent-800 on accent-50, accent-200 on accent-950/40); and social icons in `text-fg-muted` (at least 3:1 as UI components). The background fields must not push any of these below threshold.
- **Target size**: each CTA is at least 48px high (`lg`) and each social link is 44×44.
- **Motion**: see §6. No content depends on a looping animation, and the entrance completes even under reduced motion.

---

## 8. Acceptance criteria

The tester writes at least one test per item. Items marked **(manual)** are checked by hand or with Lighthouse, not in Vitest.

Test notes:
- Use `toBeInTheDocument`, not `toBeVisible`, for entrance-animated elements: they start at `opacity: 0` in jsdom.
- To test reduced motion, mock the hook: `vi.mock('motion/react', async (orig) => ({ ...(await orig()), useReducedMotion: () => true }))`. Changing `matchMedia` after motion has initialised is not reliable.
- Inject data variants through the `Hero` props `profile` and `socials`.

### Hero: structure and content (`Hero.test.jsx`)
1. The Hero renders a `<section>` with `id="home"` and `aria-labelledby="hero-heading"`, and `getByRole('region', { name: profile.name })` finds it.
2. There is exactly one `<h1>` in the Hero. Its `id` is `hero-heading` and its text equals `profile.name`.
3. `profile.role` is rendered as text and is not inside any heading element.
4. `profile.pitch` is rendered inside a `<p>` element.
5. When `profile.availability` is a non-empty string, its text is rendered and the dot next to it has `aria-hidden="true"`.
6. When `profile.availability` is `null`, `''` or missing, no badge is rendered (the default availability text is not in the document).

### Hero: CTAs
7. `getByRole('link', { name: profile.cta.projects })` has `href="#projects"`, has no `download` attribute, and has no `target` attribute.
8. `getByRole('link', { name: profile.cta.resume })` has `href` equal to `profile.resumeUrl`.
9. The resume link has `download="Alex-Morgan-Resume.pdf"` for the default profile (`<name words joined by "-">-Resume.pdf`), and it has no `target` attribute.
10. The resume link's accessible name is exactly `profile.cta.resume` (the download icon adds nothing to it), and its `<svg>` has `aria-hidden="true"`.
11. In DOM order, the projects link comes before the resume link, and both come before the first social link.
12. Pressing Tab from the document start (with `userEvent.tab()`) focuses, in order: the projects link, the resume link, then each social link in `socials` order. No other element inside the Hero receives focus.

### Hero: social links
13. The Hero contains a list named "Social profiles" with exactly `socials.length` links, in the same order as the data.
14. Each social link's `href` equals its item's `href`.
15. A link whose `href` starts with `http` has `target="_blank"`, a `rel` containing both `noopener` and `noreferrer`, and the accessible name `` `${label} (opens in a new tab)` ``.
16. A `mailto:` link has no `target` attribute, and its accessible name equals its `label`.
17. Every icon `<svg>` inside the social links has `aria-hidden="true"`.

### Hero: portrait
18. With the default profile, `getByRole('img', { name: profile.photoAlt })` is an `<img>` whose `src` attribute equals `profile.photo`, and `profile.photoAlt` is non-empty.
19. That `<img>` has `width="800"`, `height="800"` and `fetchpriority="high"`, and its `loading` attribute is not `"lazy"`.
20. With `photo: null`, no `<img>` element is rendered. An element with `role="img"` and accessible name `profile.name` is rendered and contains the text `AM`.
21. The clip-path `<svg>` is `aria-hidden="true"` and contains a `<clipPath id="hero-blob">`.

### Hero: background and decoration
22. `getByTestId('hero-background')` has `aria-hidden="true"`, has the class `pointer-events-none`, and contains no focusable elements (no `a`, `button`, `input` or `[tabindex]`) and no text.
23. By default (reduced motion off), `hero-background` and `hero-portrait` both have `data-animated="true"`.
24. With `useReducedMotion` mocked to return `true`, `hero-background` and `hero-portrait` both have `data-animated="false"`, and all content from AC 2–4, 7–8, 13 and 18 is still in the document.
25. No element inside the Hero has a positive `tabIndex`.
26. Rendering the Hero logs no React warnings or errors to the console (spy on `console.error`, which also catches unknown-prop warnings such as a wrongly cased `fetchPriority`).

### Motion tokens (`motion.test.js`)
27. `heroSequence.show.transition` has `staggerChildren === 0.08` and `delayChildren === 0.1`.
28. `delayChildren + 5 * staggerChildren + duration.slow <= 1.2`: the 6-item sequence fits the budget.
29. `photoIn.hidden.opacity` is greater than 0 and at least 0.4, `photoIn.hidden.scale` is less than 1, and `photoIn.show` is `{ opacity: 1, scale: 1 }` with `transition.duration === duration.slow`.
30. `floatLoop(12)` returns `{ duration: 12, delay: 0, repeat: Infinity, repeatType: 'mirror' }`, plus an `ease`. `floatLoop(4).duration === 8`, `floatLoop(30).duration === 20` and `floatLoop(10, 1).delay === 1`. The original skill exports (`duration`, `ease`, `fadeUp`, `fadeIn`, `scaleIn`, `stagger`, `revealViewport`) are unchanged.

### Button (`Button.test.jsx`)
31. With `href`, Button renders an `<a>` with that `href`. Without `href`, it renders a `<button>` with `type="button"`.
32. `type="submit"` without `href` renders `type="submit"`. With `href`, no `type` attribute is rendered.
33. `download` set to `true` renders `download=""`. `download="x.pdf"` renders `download="x.pdf"`. Without `href`, `download` is not rendered.
34. `external` with `href` renders `target="_blank"` and `rel="noopener noreferrer"`. Without `external`, neither attribute is rendered.
35. The root has `data-variant="primary"` by default and `data-variant="secondary"` when `variant="secondary"`.
36. When `icon` is passed, an `<svg aria-hidden="true">` is rendered. The accessible name equals the children text only. With `iconPosition="end"`, the svg comes after the text node.
37. `onClick` fires on click; `aria-*` and `data-*` props are forwarded; `className` is appended (the root has both an internal class, e.g. `rounded-xl`, and the custom class).
38. The root's class list includes `focus-visible:outline-2`, and it does not contain `outline-none` unless a `focus-visible:outline` class is also present.

### SocialLinks (`SocialLinks.test.jsx`)
39. It renders `<ul>` with `aria-label` "Social profiles" by default (or the given `label`), with one `<li>` per item.
40. An item with an unknown `icon` name still renders its link with the correct `href` and accessible name (fallback icon, no crash).
41. Each link has the class `size-11` (44px hit area).

### App integration (`App.test.jsx`)
42. `<App />` renders `getByRole('main')`, which contains the `#home` section as its first element child. The whole page has exactly one `level: 1` heading, named `profile.name`.

### Manual checks
43. **(manual)** Lighthouse (mobile, production `npm run build && npm run preview`): CLS = 0, LCP ≤ 2.5s, and the photo `<img>` is not reported as rendered while fully transparent.
44. **(manual)** In the Performance panel, the last entrance animation ends by 1.2s after the first frame in which the Hero renders.
45. **(manual)** At 360px width: no horizontal scrollbar; the photo is above the name; the name, role and both CTAs fit within 740px of viewport height. At 768px and 1280px: two columns with the photo on the right.
46. **(manual)** With OS "reduce motion" on: nothing moves (portrait, background, buttons), content fades in and is fully readable, and "View Projects" jumps without smooth scrolling.
47. **(manual)** Light and dark modes: contrast for the name, role, pitch, badge, CTAs and icons meets the ratios in §7 at the most tinted point of the background (DevTools contrast picker). The halo is visible but never behind text.
48. **(manual)** The portrait stays upright while its outline slowly changes shape. The blob never reveals the square corners of the image during rotation.

---

## 9. Out of scope
- Navbar (4.1), the theme toggle, and the skip link. The Hero only reserves `--nav-height`.
- The `#projects` section (5.5). The link target is missing until then, which is acceptable.
- Real content, the real photo, the real resume, and conversion of the photo to WebP (user-supplied later).
- Scroll-linked Hero effects (parallax, scroll-out fade) and pointer-following effects.
- Typewriter or rotating role text.
- Path `d` morphing, or any animation of non-transform/opacity properties.
- Social links in the Navbar and Footer. `SocialLinks` is built here for reuse; wiring it into those components belongs to 4.1 and 4.2.
- E2E or visual-regression tests.
