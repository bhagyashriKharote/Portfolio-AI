# Spec: Foundation (Progress items 1, 2, 3)

Source plan: [docs/plans/foundation.md](../plans/foundation.md) (tasks 1–19). This spec is binding wherever it differs from the plan. All paths below are relative to `vite-project/` unless stated otherwise.

## Summary
Turn the Vite starter into the themed, animated base that every section builds on. It does not add a visible section yet. After this work the page renders one placeholder `<main id="main">` with a single `<h1>`, inside `<MotionConfig reducedMotion="user">`.

Deliverables:
- **Step 1 (Housekeeping):** package rename, demo removal, `index.html` metadata, monogram favicon.
- **Step 2 (Styling and motion):** folder structure, Tailwind v4, design tokens (colour, type, radius, shadow, spacing), dark mode with no flash on load, `useTheme`, `src/lib/motion.js`, app-wide `MotionConfig`.
- **Step 3 (Data layer):** dummy content in `src/data/*.js`, placeholder images and resume PDF, data shape tests.

Anchor ids: only `#main` exists after this item. Section anchors (`#home`, `#projects`, …) come with their own items.

---

## Design direction (from `frontend-design`)

**Subject:** the portfolio of an SAP UI5 / Fiori consultant. The audience is hiring managers, SAP practice leads and enterprise clients. The site has to show "this person builds calm, precise enterprise UI".

**Concept: "Engineered calm."** The look borrows Fiori Horizon's discipline (cool neutrals, one clear action blue, generous whitespace, strict alignment) without copying SAP branding. There are no SAP logos, no "72" typeface and no Shell bar imitation.

**Principles**
1. **Blue means action, teal means status.** Primary blue is used only for things you can click (links, buttons, focus). The teal accent marks state or highlights, such as the current role, an active filter or a "live" badge. Neither colour is used as decoration on its own.
2. **One bold element per screen.** The display type (Sora, large, tight, left-aligned) is the memorable element. Everything around it stays quiet.
3. **Left-aligned, grid-true layout.** Content aligns to one left edge inside a `max-w-page` container. Text is not centred except in very small, isolated components.
4. **Radius encodes hierarchy.** Controls, cards and media each have their own radius (see the table). Not everything is rounded the same.
5. **Shadows are tinted, not grey.** Elevation uses a navy-tinted shadow in light mode. Dark mode relies on the raised surface plus a border rather than on shadow.
6. **Sentence case everywhere.** No all-caps eyebrow labels, no `→` added to buttons, no middle-dot meta strings in UI copy. (The document `<title>` is the only place a separator is used.)

---

## Files

### Step 1
| Action | File |
|---|---|
| Change | `package.json`: `"name": "portfolio"`; then `npm install` so `package-lock.json` (`name` and `packages[""].name`) say `portfolio` |
| Delete | `src/App.css`, `src/assets/hero.png`, `src/assets/react.svg`, `src/assets/vite.svg`, the now-empty `src/assets/`, `public/icons.svg`, `dist/` |
| Rewrite | `src/App.jsx` (placeholder, see Component API) |
| Change | `src/App.test.jsx` (keep the smoke test and add the `main` assertion) |
| Change | `index.html` (metadata, no-flash script) |
| Replace | `public/favicon.svg` (monogram) |

### Step 2
| Action | File |
|---|---|
| Create | `src/components/layout/.gitkeep`, `src/components/ui/.gitkeep`, `src/sections/.gitkeep` |
| Create | folders `src/data`, `src/hooks`, `src/lib` (they get real files, so no `.gitkeep`) |
| Change | `package.json` devDependencies: `tailwindcss`, `@tailwindcss/vite` |
| Change | `package.json` dependencies: `motion`, `react-icons`, `@fontsource-variable/sora`, `@fontsource-variable/inter` |
| Change | `vite.config.js`: `plugins: [react(), tailwindcss()]` (import from `@tailwindcss/vite`); the `test` block stays exactly as it is |
| Rewrite | `src/index.css` (see Layout & visual) |
| Change | `src/main.jsx`: font imports |
| Create | `src/hooks/useTheme.js`, `src/hooks/useTheme.test.js` |
| Create | `src/lib/motion.js` |

### Step 3
| Action | File |
|---|---|
| Create | `src/data/profile.js`, `socials.js`, `skills.js`, `experience.js`, `projects.js` |
| Create | `src/data/data.test.js` |
| Create | `public/images/profile-placeholder.svg` |
| Create | `public/images/projects/<project-id>.svg` (one per project) |
| Create | `public/resume.pdf` |
| Create | `.gitattributes` at the **repo root**: `*.pdf binary` and `*.svg text eol=lf` |

Tests that check the HTML, CSS, assets and config (criteria 1–2, 4–17, 35–37) go in `src/foundation.test.js`. That file reads files with `node:fs` relative to `process.cwd()`, which is `vite-project/`.

---

## Data shape

Rules for every file in `src/data/`:
- **Line 1 is exactly** `// DUMMY CONTENT — replace with real info` (with a real em dash, U+2014).
- Plain JS only: no JSX, no imports of components or images. Images are referenced as public-root paths starting with `/`.
- Every file has a **default export**. `projects.js` also has the named export `projectCategories`.
- Everything is fictional. Emails use `@example.com`. Links are `#`, `mailto:…@example.com` or start with `https://example.com/`. Do not use real employers, clients or SAP customer names.
- `id` values are kebab-case strings, unique within their collection.

### `profile.js` (default export: object)
| Field | Type | Notes |
|---|---|---|
| `name` | string | `'Alex Morgan'` |
| `initials` | string | `'AM'`; the Hero falls back to this when `photo` is null |
| `role` | string | `'SAP UI5 / Fiori Consultant'` |
| `tagline` | string | one line, at most 80 characters |
| `pitch` | string | 1–2 sentences, at most 240 characters |
| `location` | string | `'Remote, Europe'` |
| `email` | string | `'alex.morgan@example.com'` |
| `yearsOfExperience` | number | positive integer, `7` |
| `photo` | string \| null | `'/images/profile-placeholder.svg'` |
| `photoAlt` | string | non-empty |
| `resumeUrl` | string | `'/resume.pdf'` |
| `cta` | `{ projects: string, resume: string }` | `'View Projects'`, `'Download Resume'` |

Each field the Hero uses (`name`, `role`, `pitch`, `photo`, `photoAlt`, `resumeUrl`, `cta`) carries an inline `// TODO(user)` comment, as Hero plan task 3 requires.

```js
// DUMMY CONTENT — replace with real info
const profile = {
  name: 'Alex Morgan', // TODO(user)
  initials: 'AM',
  role: 'SAP UI5 / Fiori Consultant', // TODO(user)
  tagline: 'Fiori apps that people actually like using.',
  pitch:
    'I design and build SAPUI5 and Fiori Elements apps on SAP BTP, turning complex approval and maintenance processes into fast, focused screens.', // TODO(user)
  location: 'Remote, Europe',
  email: 'alex.morgan@example.com',
  yearsOfExperience: 7,
  photo: '/images/profile-placeholder.svg', // TODO(user)
  photoAlt: 'Placeholder portrait of Alex Morgan', // TODO(user)
  resumeUrl: '/resume.pdf', // TODO(user)
  cta: { projects: 'View Projects', resume: 'Download Resume' }, // TODO(user)
}
export default profile
```

### `socials.js` (default export: array of `{ id, label, href, icon }`)
`icon` is the name of a **Font Awesome export from `react-icons/fa`**, given as a string. Every icon comes from that one package, so a consumer can map names with a single `import * as Fa from 'react-icons/fa'`, or with a small explicit map.

**SiSap decision:** do not use `SiSap`. It is the SAP corporate logo, which the plan's branding rule forbids, and Simple Icons may remove brand glyphs over time. SAP Community uses the generic `FaUsers`, which has always been in `react-icons/fa`.

| id | label | href | icon |
|---|---|---|---|
| `linkedin` | `LinkedIn` | `https://example.com/linkedin/alex-morgan` | `FaLinkedin` |
| `github` | `GitHub` | `https://example.com/github/alex-morgan` | `FaGithub` |
| `sap-community` | `SAP Community` | `https://example.com/sap-community/alex-morgan` | `FaUsers` |
| `email` | `Email` | `mailto:alex.morgan@example.com` | `FaEnvelope` |

The order is as listed. Consumers treat any `href` that starts with `http` as external (`target="_blank" rel="noopener noreferrer"`).

### `skills.js` (default export: array of groups)
```js
// { id: string, title: string, items: Array<{ name: string, level?: 'expert' | 'advanced' | 'working' }> }
```
| id | title | required item names (more items are allowed) |
|---|---|---|
| `sap-ui5-fiori` | `SAP UI5 / Fiori` | SAPUI5, Fiori Elements, Fiori Launchpad, SAP BTP, CAP, OData V2/V4, SAP Gateway, ABAP RAP (basics), SAP Business Application Studio |
| `frontend` | `Frontend` | JavaScript, TypeScript, React, HTML, CSS |
| `tools` | `Tools` | Git, CI/CD, Jira, Postman, npm |

`level` is optional. When it is present it must be one of the three values listed.

### `experience.js` (default export: array, newest first, 3–4 entries)
```js
{
  id: 'northwind-fiori-lead',
  company: 'Northwind Consulting Group',   // fictional
  role: 'Senior Fiori Consultant',
  location: 'Remote',
  start: '2022-03',                         // ISO YYYY-MM
  end: null,                                // null only for the current (first) role
  summary: 'One or two sentences.',
  highlights: ['…', '…'],                   // 2–4 non-empty strings
  tech: ['SAPUI5', 'Fiori Elements', 'CAP'] // at least 1 non-empty string
}
```
Use fictional companies only (for example Northwind Consulting Group, Bluepeak Digital, Helix Enterprise Solutions). The roles progress from UI5 developer to Fiori consultant. Each `start` is earlier than or equal to the previous entry's `start`, and every `end` that is not null is equal to or later than its `start`.

### `projects.js` (default export: array, 4–6 entries; named export `projectCategories`)
```js
export const projectCategories = ['Fiori Elements', 'Freestyle UI5', 'BTP / CAP']

{
  id: 'po-approval',
  title: 'Purchase order approval',
  summary: 'One or two sentences, at most 200 characters.',
  tags: ['SAPUI5', 'OData V2'],              // 1–5 strings
  category: 'Freestyle UI5',                 // one of projectCategories
  image: '/images/projects/po-approval.svg', // must equal `/images/projects/${id}.svg`
  imageAlt: 'Placeholder illustration of the purchase order approval app',
  links: { demo: '#', repo: '#' },           // both strings: '#' or https://example.com/...
}
```
Every category in `projectCategories` is used by at least one project. Suggested projects: purchase order approval, maintenance orders list report, leave requests on BTP (CAP), Launchpad content and theming rollout, sales analytics overview page (OData V4).

---

## Component API

### `App` (`src/App.jsx`, default export, no props)
In this item it renders only:
```jsx
<MotionConfig reducedMotion="user">
  <main id="main" className="mx-auto grid min-h-svh max-w-page place-content-center px-5 sm:px-8 lg:px-10">
    <h1 className="font-display text-h2 text-fg">Portfolio coming soon</h1>
  </main>
</MotionConfig>
```
Later items replace the `<h1>` with sections. `MotionConfig` and `<main id="main">` stay.

### `useTheme()` (`src/hooks/useTheme.js`)
```js
export const THEME_STORAGE_KEY = 'theme'
export function useTheme(): {
  theme: 'light' | 'dark' | 'system',
  resolvedTheme: 'light' | 'dark',
  setTheme: (next: 'light' | 'dark' | 'system') => void,
  toggleTheme: () => void,
}
```
Also add `export default useTheme`.

Behaviour:
- **Initial `theme`:** read `localStorage.getItem(THEME_STORAGE_KEY)` inside try/catch. `'light'` or `'dark'` is used as it is. Anything else (missing, invalid, or storage throws) gives `'system'`.
- **`resolvedTheme`:** equals `theme` unless `theme === 'system'`. In that case it is `'dark'` when `matchMedia('(prefers-color-scheme: dark)').matches`, and `'light'` otherwise.
- **`setTheme(next)`:** `'light'` or `'dark'` writes `localStorage[THEME_STORAGE_KEY] = next`. `'system'` removes the key. Any other value does nothing. Storage errors are caught and the state still updates.
- **`toggleTheme()`:** calls `setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')`. Toggling always produces an explicit choice.
- **Effect:** `document.documentElement.classList.toggle('dark', resolvedTheme === 'dark')` runs whenever `resolvedTheme` changes.
- **System listener:** only while `theme === 'system'`, subscribe with `mql.addEventListener('change', …)` and update `resolvedTheme` (and the class) when it fires. Unsubscribe when `theme` changes or the component unmounts.
- A comment at the top of the file states that the inline script in `index.html` copies this logic and must be kept in sync.
- Syncing several hook instances, or several tabs, is out of scope. Navbar 4.1 is expected to be the only consumer.

**Test note:** the `setup.js` stub uses `??=` and always reports `matches: false`. Tests that need a dark OS preference or a `change` event must `vi.spyOn(window, 'matchMedia')` with their own mock that keeps its listeners, and restore it in `afterEach`. Also clear `localStorage` and remove the `dark` class from `<html>` in `afterEach`.

### `src/lib/motion.js`
Copy the code block from `.claude/skills/motion-ui-animation/SKILL.md` **verbatim**. It exports `duration`, `ease`, `fadeUp`, `fadeIn`, `scaleIn`, `stagger` and `revealViewport`. Do not add `heroSequence` or `floatLoop` here; Hero task 2 adds them.

---

## Layout & visual

### `index.html`
In `<head>`, in this order:
1. `<meta charset="UTF-8" />` and the viewport meta (keep them).
2. **The no-flash script** (a classic inline script, not `type="module"`), placed before any stylesheet or module script:
   ```html
   <script>
     (function () {
       try {
         var t = localStorage.getItem('theme');
         var dark = t === 'dark' || (t !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
         if (dark) document.documentElement.classList.add('dark');
       } catch (e) {}
     })();
   </script>
   ```
3. `<title>Alex Morgan · SAP UI5 / Fiori Consultant</title>`
4. `<meta name="description" content="Alex Morgan is an SAP UI5 and Fiori consultant who designs and builds Fiori Elements, freestyle UI5 and BTP apps that make enterprise work faster and clearer." />` (159 characters)
5. `<meta name="color-scheme" content="light dark" />`
6. `<meta name="theme-color" media="(prefers-color-scheme: light)" content="#F5F6F7" />` and `<meta name="theme-color" media="(prefers-color-scheme: dark)" content="#0E1620" />`
7. Open Graph: `og:type` = `website`, `og:title` = the `<title>` text, `og:description` = the description text, `og:site_name` = `Alex Morgan`, `og:locale` = `en_US`
8. `<meta name="twitter:card" content="summary_large_image" />`, plus `twitter:title` and `twitter:description` (same text as above)
9. `<!-- TODO(deploy): absolute og:url / og:image -->` (no `og:url` or `og:image` meta tags)
10. `<link rel="icon" type="image/svg+xml" href="/favicon.svg" />`

`<html lang="en">` stays. There are no requests to Google Fonts or any other third-party origin.

CSP note (for Step 8): the inline script will need a `sha256-…` hash if a Content-Security-Policy is added.

### `public/favicon.svg`
`viewBox="0 0 32 32"`. A `<rect width="32" height="32" rx="7" fill="#0070F2"/>` with a centred `<text>` reading `AM`: `fill="#FFFFFF"`, `font-family="system-ui, -apple-system, Segoe UI, sans-serif"`, `font-weight="700"`, `font-size="15"`, `letter-spacing="-0.5"`, `text-anchor="middle"`, `x="16" y="21"`. White on #0070F2 is 4.56:1.

### Colour tokens (`src/index.css`)

**Primary (Fiori Horizon-inspired blue), `@theme` `--color-primary-*`**
| 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
|---|---|---|---|---|---|---|---|---|---|---|
| #EBF5FF | #D6EBFF | #ADD5FF | #75B6FF | #3D94FA | #1A80F5 | **#0070F2** | #005AC4 | #00489E | #00387A | #00234D |

**Accent (teal), `@theme` `--color-accent-*`**
| 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950 |
|---|---|---|---|---|---|---|---|---|---|---|
| #EAFBFA | #CCF4F2 | #9BE8E4 | #5FD4D0 | #2BBDBA | **#0FA3A3** | #0B8282 | #086B6B | #0A5556 | #0B4647 | #022B2C |

**Semantic tokens.** Define the raw variables on `:root` (light) and `.dark`, then expose them with `@theme inline { --color-<name>: var(--<name>); }`.

| Token (utility) | Light | Dark | Use |
|---|---|---|---|
| `surface` (`bg-surface`) | #F5F6F7 | #0E1620 | page background |
| `surface-muted` | #EBEEF1 | #121C27 | alternating section bands, code and tag chips |
| `surface-raised` | #FFFFFF | #16212E | cards, menus, inputs |
| `fg` (`text-fg`) | #1D2D3E | #EAECEE | body text and headings |
| `fg-muted` | #475E75 | #A9B4BE | secondary text and meta |
| `border` | #D9DEE3 | #2A3847 | decorative dividers and card outlines |
| `border-strong` | #6A7F94 | #64768A | input and control outlines (non-text 3:1) |
| `link` | primary-700 #005AC4 | primary-300 #75B6FF | **small text links, inline text in brand colour** |
| `focus` | primary-600 #0070F2 | primary-400 #3D94FA | focus outline |
| `accent-fg` | accent-700 #086B6B | accent-300 #5FD4D0 | small text in the accent colour (status, badges) |
| `on-primary` | #FFFFFF | #FFFFFF | text on primary-600 buttons |

**Contrast decision (resolves the plan's risk).** #0070F2 is 4.56:1 on white but only about 4.2:1 on the #F5F6F7 page surface, so it fails AA for small text there. Therefore:
- Small or body-size coloured text uses `text-link` (primary-700 on light, primary-300 on dark) or `text-accent-fg` (accent-700 on light, accent-300 on dark).
- Primary-600 is used only as a **fill** (`bg-primary-600 text-on-primary`, 4.56:1, hover `bg-primary-700`, 6.4:1), for the focus outline, and for large display text of 24px or more (3:1 rule).
- In dark mode, buttons keep `bg-primary-600 text-on-primary`.
- Accent-500 is never used for text.

Approximate WCAG ratios (the tester checks the exact ones; all must pass):
| Pair | Ratio | Needs |
|---|---|---|
| fg on surface (light) | ~12.9 | 4.5 |
| fg-muted on surface (light) | ~6.2 | 4.5 |
| fg-muted on surface-muted (light) | ~5.8 | 4.5 |
| link (#005AC4) on surface (light) | ~5.9 | 4.5 |
| link on surface-raised (light) | ~6.4 | 4.5 |
| accent-fg (#086B6B) on surface (light) | ~5.8 | 4.5 |
| on-primary on primary-600 | ~4.56 | 4.5 |
| border-strong on surface (light) | ~3.8 | 3.0 |
| focus (#0070F2) on surface (light) | ~4.2 | 3.0 |
| fg on surface (dark) | ~15.4 | 4.5 |
| fg-muted on surface-raised (dark) | ~7.7 | 4.5 |
| link (#75B6FF) on surface-raised (dark) | ~7.7 | 4.5 |
| accent-fg (#5FD4D0) on surface-raised (dark) | >7 | 4.5 |
| border-strong on surface-raised (dark) | ~3.5 | 3.0 |
| focus (#3D94FA) on surface (dark) | ~5.9 | 3.0 |

### Typography
- Fonts: `@fontsource-variable/sora` (display) and `@fontsource-variable/inter` (body), self-hosted. Import them in `main.jsx` **before** `./index.css`:
  ```js
  import '@fontsource-variable/sora'
  import '@fontsource-variable/inter'
  import './index.css'
  ```
- `@theme`: `--font-display: "Sora Variable", ui-sans-serif, system-ui, sans-serif;` and `--font-sans: "Inter Variable", ui-sans-serif, system-ui, sans-serif;`
- Pairing decision (closes the plan's open question): keep Sora with Inter. Sora's wide geometric forms carry the personality. Inter is a neutral, highly legible UI face with tabular figures, and it does the job Fiori's 72 does without imitating it.

Type scale: a 1.25 major-third ratio on a 16px base, with fluid sizes for the two display steps. Define the custom steps in `@theme` using Tailwind v4's `--text-*--line-height`, `--letter-spacing` and `--font-weight` sub-tokens.

| Role | Utility | Size | Line height | Tracking | Family and weight |
|---|---|---|---|---|---|
| Display (hero name) | `text-display` | `clamp(2.75rem, 1.5rem + 5vw, 4.75rem)` (44 to 76px) | 1.02 | -0.025em | Sora 700 |
| Section title (h2) | `text-h2` | `clamp(2rem, 1.4rem + 2.4vw, 3rem)` (32 to 48px) | 1.1 | -0.02em | Sora 600 |
| Card or role title (h3) | `text-xl sm:text-2xl` | 20 / 24px | 1.25 | -0.01em | Sora 600 |
| Lead (pitch, intro) | `text-lg sm:text-xl` | 18 / 20px | 1.6 | 0 | Inter 400, `text-fg-muted` |
| Body | `text-base` | 16px | 1.6 | 0 | Inter 400 |
| Meta / small | `text-sm` | 14px | 1.5 | 0 | Inter 500, `text-fg-muted` |
| Caption | `text-xs` | 12px | 1.4 | 0.01em | Inter 500; non-essential text only |

Rules: body text stays within a measure of 65ch at most (`max-w-prose`). Headings use `text-wrap: balance` and paragraphs use `text-wrap: pretty`. There are no all-caps labels.

### Radius (Tailwind defaults, mapped to roles)
| Role | Utility |
|---|---|
| Inline chips, tags, badges | `rounded-full` |
| Buttons, inputs, small controls | `rounded-lg` (0.5rem) |
| Cards and panels | `rounded-xl` (0.75rem) |
| Media (photo, project images) and large panels | `rounded-2xl` (1rem) |

### Shadows
Define raw variables on `:root` and `.dark` and expose them with `@theme inline` (`--shadow-raised: var(--elev-1); --shadow-lifted: var(--elev-2);`), which gives the `shadow-raised` and `shadow-lifted` utilities.
| Token | Light | Dark |
|---|---|---|
| `--elev-1` | `0 1px 2px rgb(0 35 77 / 0.06), 0 2px 8px rgb(0 35 77 / 0.06)` | `0 1px 2px rgb(0 0 0 / 0.4)` |
| `--elev-2` | `0 2px 4px rgb(0 35 77 / 0.08), 0 12px 24px -6px rgb(0 35 77 / 0.16)` | `0 2px 4px rgb(0 0 0 / 0.45), 0 12px 24px -6px rgb(0 0 0 / 0.5)` |

In dark mode, cards also carry `border border-border` so that elevation reads without relying on shadow.

### Spacing rhythm and layout
- 4px base (Tailwind's default `--spacing: 0.25rem`; do not override it).
- `@theme`: `--container-page: 72rem;` gives `max-w-page`.
- Page gutters: `px-5` (mobile, below 640) / `sm:px-8` (tablet, 640–1024) / `lg:px-10` (desktop, above 1024).
- Section vertical padding (convention for later items): `py-20` / `sm:py-24` / `lg:py-32`.
- Stack gaps: `gap-4` between related items, `gap-8` between groups, `gap-12 lg:gap-16` between columns.
- Breakpoints are Tailwind's defaults: `sm` 640 and `lg` 1024 match the spec's tiers; `md` 768 may be used within the tablet tier.

### `src/index.css` structure (in this order)
1. `@import "tailwindcss";` (the first line)
2. `@custom-variant dark (&:where(.dark, .dark *));`
3. `@theme { … }`: primary and accent scales, fonts, `--text-display*`, `--text-h2*`, `--container-page`
4. `:root { … }` and `.dark { … }`: raw semantic variables, `--elev-*`, and `--nav-height: 4rem` (on `:root`)
5. `@theme inline { … }`: `--color-surface`, `--color-surface-muted`, `--color-surface-raised`, `--color-fg`, `--color-fg-muted`, `--color-border`, `--color-border-strong`, `--color-link`, `--color-focus`, `--color-accent-fg`, `--color-on-primary`, `--shadow-raised`, `--shadow-lifted`
6. `@layer base { … }`:
   - `*, ::before, ::after { border-color: var(--border); }` (so borders do not fall back to currentColor)
   - `html { @apply bg-surface text-fg font-sans antialiased; color-scheme: light; }` and `html.dark { color-scheme: dark; }`
   - `h1, h2, h3, h4 { font-family: var(--font-display); text-wrap: balance; }` and `p { text-wrap: pretty; }`
   - `@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }`
   - `[id] { scroll-margin-top: var(--nav-height); }`
   - `:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }`
   - `::selection { background: var(--color-primary-200); color: var(--color-primary-950); }` and `.dark ::selection { background: var(--color-primary-800); color: #FFFFFF; }`

No global `transition` on `color`, `background-color` or `all`. Switching theme is instant.

### Placeholder assets
- `public/images/profile-placeholder.svg`: `viewBox="0 0 800 800"`, with `width`/`height` of 800. Background `#CBD3DB`, a centred head-and-shoulders silhouette in `#8396A8`, and no brand colours (it reads well on both surfaces). The first child is `<!-- DUMMY CONTENT — replace with real photo -->`.
- `public/images/projects/<id>.svg`: `viewBox="0 0 1600 1000"` (16:10). Background primary-50 `#EBF5FF`, plus a simple app-frame wireframe: a header bar in primary-600 and 3–6 rounded rectangles in `#D6EBFF` / `#ADD5FF` / `#FFFFFF`. No text is needed, and no SAP logos. Each starts with `<!-- DUMMY CONTENT — replace with real screenshot -->`.
- `public/resume.pdf`: see the next section.

### `public/resume.pdf` (minimal PDF that strict viewers accept)
Generate the file once with a throwaway Node script (keep it out of the repo, for example in a temp folder). The script builds the file as a `Buffer` and computes **exact byte offsets**, so the PDF is never hand-counted. Requirements:
- Header: `%PDF-1.4\n` followed by the binary marker line `%` + bytes `0xE2 0xE3 0xCF 0xD3` + `\n`.
- Line endings are LF only. Write the file as binary. `.gitattributes` marks `*.pdf binary` so git never converts line endings on Windows.
- Exactly five objects:
  1. `<< /Type /Catalog /Pages 2 0 R >>`
  2. `<< /Type /Pages /Kids [3 0 R] /Count 1 >>`
  3. `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>`
  4. A content stream `<< /Length N >>`, where N is the exact byte length of the content between `stream\n` and `\nendstream`. Content: `BT /F1 20 Tf 72 760 Td (DUMMY RESUME: replace with real resume) Tj ET`
  5. `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>`
- The `xref` table has `0 6`, then entry 0 `0000000000 65535 f \n`, then one entry per object, `OOOOOOOOOO 00000 n \n`. Each entry is exactly 20 bytes (10-digit offset, space, 5-digit generation, space, `n` or `f`, space, `\n`).
- `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n<byte offset of "xref">\n%%EOF\n`
- Check it by hand once: it opens in Chrome or Edge and in a strict viewer (Adobe Reader, or `qpdf --check` if available) without a repair prompt.

---

## Motion
- `src/lib/motion.js` is the only source of timings and variants (verbatim from the skill). This item adds **no animations**.
- `App` wraps everything in `<MotionConfig reducedMotion="user">`, so every later `motion` component respects the OS setting automatically.
- Smooth anchor scrolling is CSS-only and only applies under `prefers-reduced-motion: no-preference`.
- Theme changes are instant: no cross-fade and no colour transitions, so nothing flashes or animates on load.
- `heroSequence` and `floatLoop` belong to the Hero item.

## Accessibility
- `<html lang="en">`, with one `<main id="main">` as the skip-link target that Navbar 4.1 will add, and exactly one `<h1>` on the page (the placeholder now, the Hero name later).
- The focus outline is visible on every focusable element (`:focus-visible`, 2px, offset 2px) and meets 3:1 in both themes. Nothing sets `outline: none` without a replacement.
- The `color-scheme` meta and CSS `color-scheme` give native controls and scrollbars the correct theme.
- The contrast pairs in the table above meet WCAG 2.2 AA. Brand blue used as small text always goes through `text-link`.
- Placeholder images ship with non-empty alt text in the data (`photoAlt`, `imageAlt`). Decorative SVGs used later must be `aria-hidden`.
- Social labels are human-readable (`LinkedIn`, `GitHub`, `SAP Community`, `Email`), so icon-only links can use `label` as their `aria-label`.
- Reduced motion is respected through both `MotionConfig` and the scroll-behaviour media query.

---

## Acceptance criteria

### Step 1: Housekeeping
1. `package.json` has `"name": "portfolio"`, and `package-lock.json` has `name` and `packages[""].name` equal to `"portfolio"`.
2. These paths do not exist: `src/App.css`, `src/assets/`, `public/icons.svg`, `dist/`. No file under `src/` contains the strings `App.css`, `react.svg`, `vite.svg` or `hero.png`.
3. `render(<App />)` gives exactly one element with role `main`, and it has `id="main"`. It contains exactly one heading of level 1. The original "renders without crashing" test still passes.
4. `index.html` has `<html lang="en">` and `<title>` exactly `Alex Morgan · SAP UI5 / Fiori Consultant`. Its `meta[name=description]` content is 150–160 characters long.
5. `index.html` has `og:type="website"` and non-empty `og:title`, `og:description`, `og:site_name` and `og:locale`. It has `twitter:card="summary_large_image"` and non-empty `twitter:title` and `twitter:description`. It contains the comment `TODO(deploy): absolute og:url / og:image` and **no** `og:url` or `og:image` meta tags.
6. `index.html` has `meta[name=color-scheme]` with content `light dark`, and two `meta[name=theme-color]` tags: `(prefers-color-scheme: light)` with `#F5F6F7`, and `(prefers-color-scheme: dark)` with `#0E1620`.
7. `index.html` links `/favicon.svg` as `image/svg+xml`. `public/favicon.svg` has `viewBox="0 0 32 32"`, contains `#0070F2` (case-insensitive) and a `<text>` element whose content is `AM`.
8. `index.html` does not reference `fonts.googleapis.com`, `fonts.gstatic.com` or any other `http(s)://` stylesheet or script.

### Step 2: Styling and motion foundation
9. The folders `src/components/layout`, `src/components/ui`, `src/sections`, `src/data`, `src/hooks` and `src/lib` exist. Each of `layout`, `ui` and `sections` contains `.gitkeep`.
10. `tailwindcss` and `@tailwindcss/vite` are in `devDependencies`. `motion`, `react-icons`, `@fontsource-variable/sora` and `@fontsource-variable/inter` are in `dependencies`. `vite.config.js` imports from `@tailwindcss/vite`, calls `tailwindcss()` in `plugins`, and still has `test.environment: 'jsdom'`, `globals: true`, `setupFiles: './src/test/setup.js'` and `css: false`.
11. The first non-comment line of `src/index.css` is `@import "tailwindcss";`. The file contains `@custom-variant dark (&:where(.dark, .dark *));`, every `--color-primary-{50…950}` and `--color-accent-{50…950}` with the hex values in this spec, `--font-display` and `--font-sans` with the families in this spec, `--text-display`, `--text-h2` and `--container-page: 72rem`.
12. `src/index.css` defines every semantic raw variable (`--surface`, `--surface-muted`, `--surface-raised`, `--fg`, `--fg-muted`, `--border`, `--border-strong`, `--link`, `--focus`, `--accent-fg`, `--on-primary`, `--elev-1`, `--elev-2`) in both a `:root` block and a `.dark` block, with the hex values in this spec. They are exposed as `--color-*` / `--shadow-*` inside `@theme inline`.
13. A contrast test computes WCAG 2.x ratios from the hex values in criteria 11–12. Every pair in the contrast table meets its "Needs" threshold in both themes.
14. `src/index.css` puts `scroll-behavior: smooth` **only** inside `@media (prefers-reduced-motion: no-preference)`. It defines `--nav-height: 4rem`, `[id] { scroll-margin-top: var(--nav-height) }`, and a `:focus-visible` rule whose outline uses `var(--color-focus)`. It contains no `outline: none` and no `transition` declaration.
15. `src/main.jsx` imports `@fontsource-variable/sora` and `@fontsource-variable/inter`, and both imports come before `./index.css`.
16. `index.html` contains a classic (non-module) inline `<script>` in `<head>` that comes before the first `<link rel="stylesheet">` and before `<script type="module">`, and it references the key `'theme'`. When that script is extracted and run in jsdom:
    - (a) storage `theme=dark` adds `dark` to `<html>`
    - (b) storage `theme=light` with an OS dark preference does not add it
    - (c) no stored value with an OS dark preference adds it
    - (d) no stored value with an OS light preference does not add it
    - (e) a `localStorage.getItem` that throws does not raise an error
17. `useTheme` exports `THEME_STORAGE_KEY === 'theme'`, and this equals the key used in the inline script.
18. `useTheme` with empty storage and the default stub returns `theme: 'system'` and `resolvedTheme: 'light'`, and `<html>` has no `dark` class.
19. `setTheme('dark')` sets `theme` and `resolvedTheme` to `'dark'`, adds `dark` to `<html>`, and stores `localStorage.theme === 'dark'`. `setTheme('light')` then removes the class and stores `'light'`.
20. `setTheme('system')` removes the `theme` key from `localStorage`.
21. `toggleTheme()` from `system` (resolved light) gives `theme: 'dark'`. Calling it again gives `'light'`. Every toggle persists.
22. When the hook mounts with `localStorage.theme = 'dark'`, it starts with `theme: 'dark'` and the class applied.
23. While `theme === 'system'`, a `matchMedia` `change` event to dark updates `resolvedTheme` to `'dark'` and adds the class. While `theme` is `'light'` or `'dark'`, the same event changes nothing. After unmount the listener is removed.
24. `setTheme('purple')` (an invalid value) changes neither state nor storage.
25. `src/lib/motion.js` exports `duration` (`{ fast: 0.15, base: 0.3, slow: 0.6 }`), `ease.out` (`[0.22, 1, 0.36, 1]`), `ease.inOut` (`[0.65, 0, 0.35, 1]`), `ease.spring` (`{ type: 'spring', stiffness: 300, damping: 30 }`), and `fadeUp`, `fadeIn`, `scaleIn` and `revealViewport` (`{ once: true, amount: 0.2 }`) as in the skill. `stagger()` returns `show.transition` with `{ staggerChildren: 0.08, delayChildren: 0 }`, and `stagger(0.1, 0.2)` returns `{ staggerChildren: 0.1, delayChildren: 0.2 }`. (Do not assert that other exports are absent; the Hero adds more.)
26. `App` renders its tree inside `MotionConfig` with `reducedMotion="user"`. Check this with `vi.mock('motion/react', …)` capturing the props of `MotionConfig`, or by a source assertion on `App.jsx`.

### Step 3: Data layer
27. Line 1 of each of `profile.js`, `socials.js`, `skills.js`, `experience.js` and `projects.js` is exactly `// DUMMY CONTENT — replace with real info`.
28. `profile` (default export) has every field in the profile table, with the documented types. `name === 'Alex Morgan'`, `initials === 'AM'`, `resumeUrl === '/resume.pdf'`, `photo` starts with `/`, `cta.projects === 'View Projects'`, `cta.resume === 'Download Resume'`, `email` ends with `@example.com`, and `yearsOfExperience` is a positive integer. `tagline` is at most 80 characters and `pitch` at most 240. All string fields are non-empty.
29. `socials` has exactly 4 entries with ids `linkedin`, `github`, `sap-community` and `email`, in that order. Each has non-empty `label`, `href` and `icon`. Every `icon` is a function exported by `react-icons/fa` (`typeof Fa[icon] === 'function'`). The SAP Community icon is `FaUsers`, and the email `href` is `mailto:alex.morgan@example.com`.
30. `skills` has the 3 groups `sap-ui5-fiori`, `frontend` and `tools`. Each has a non-empty `title` and a non-empty `items` array. Every required item name in the skills table is present in its group. Any `level` is one of `expert`, `advanced` or `working`.
31. `experience` has 3–4 entries. Every `start` matches `/^\d{4}-(0[1-9]|1[0-2])$/`. Exactly one entry has `end === null`, and it is index 0. Every other `end` matches the same pattern and is not earlier than its `start`. Entries are sorted by `start`, newest first. `company`, `role`, `location` and `summary` are non-empty strings. `highlights` has 2–4 non-empty strings and `tech` has at least 1.
32. `projects` has 4–6 entries. Each `category` is in `projectCategories`, and every category is used at least once. `image === '/images/projects/' + id + '.svg'`, and that file exists under `public/`. `imageAlt`, `title` and `summary` are non-empty, with `summary` at most 200 characters. `tags` has 1–5 strings. `links.demo` and `links.repo` are strings.
33. Within each collection (`socials`, `skills`, `skills[].items` by `name`, `experience`, `projects`), ids are unique.
34. Every URL-like value in the data files (`href`, `links.*`) is `#`, a `mailto:` address ending in `@example.com`, or starts with `https://example.com/`. Every email value ends with `@example.com`.
35. `public/images/profile-placeholder.svg` exists, has `viewBox="0 0 800 800"` and contains `DUMMY CONTENT`. `profile.photo` resolves to that file under `public/`. Every project SVG has `viewBox="0 0 1600 1000"` and contains `DUMMY CONTENT`.
36. `public/resume.pdf` starts with `%PDF-1.4` and ends with `%%EOF` (optionally followed by one `\n`). The number after `startxref` is the byte offset of the `xref` keyword. Each of the 5 in-use xref entries is the byte offset of `<n> 0 obj`, for n = 1 to 5. The trailer contains `/Size 6` and `/Root 1 0 R`. The content stream's `/Length` equals the actual stream byte length. The file contains `DUMMY RESUME`.
37. The repo-root `.gitattributes` contains `*.pdf binary`.

### Quality gates
38. `npm run lint` exits 0 with no errors and no warnings.
39. `npm run test:run` exits 0.
40. `npm run build` exits 0. The emitted `dist/assets/` contains at least one `.woff2` file, and nothing in `dist/` references `fonts.googleapis.com`.

### Manual checks (reviewer, not automated)
- In dark OS mode, a hard reload shows no light flash, and a stored theme survives the reload.
- The favicon is legible at 16px in the browser tab.
- `resume.pdf` opens in the browser and in a strict viewer without a repair prompt.
- The placeholder page reads correctly in both themes, at 360px, 768px and 1280px widths.

---

## Out of scope
- **The "DUMMY CONTENT" pre-deploy guard** (failing the build if the marker remains). This is deferred to **Step 8 (Deploy)**, which should add a check that greps `src/data` and `public/` for `DUMMY CONTENT` / `DUMMY RESUME`.
- CSP hash for the inline theme script (Step 8).
- `og:url` / `og:image` values and a 1200x630 OG image (Step 8, once the host is chosen).
- Theme toggle UI and its two-state or three-state decision; skip link (Navbar 4.1).
- `heroSequence`, `floatLoop`, `Button`, and all section components (Hero 5.1 and later).
- Syncing the theme across tabs or across several hook instances.
- Real content, photo and resume (waiting on the user).
- Prettier and coverage thresholds (Step 7).
