# Plan: Foundation (Progress items 1, 2, 3)

## Goal
Turn the Vite starter into a clean, themed and animated base for the portfolio of a fictional SAP UI5 / Fiori consultant. That means housekeeping and SEO, Tailwind v4 tokens, dark mode, motion, and a data layer filled with clearly marked dummy content. When this is done, every gate in `docs/plans/hero-section.md` is satisfied.

## Hero prerequisites covered (cross-check)
| Hero plan needs | Covered by task |
|---|---|
| Demo content removed (`App.jsx`, `App.css`, `hero.png`, `react.svg`, `vite.svg`) | 2 |
| `index.html` title and meta updated | 3 |
| `tailwindcss` + `@tailwindcss/vite` in `vite.config.js`; `@import "tailwindcss"` | 5 |
| `@theme` colours and fonts; `@custom-variant dark` | 6, 7, 8 |
| Folders `src/components/{layout,ui}`, `src/sections`, `src/data`, `src/hooks`, `src/lib` | 4 |
| `motion` installed, `src/lib/motion.js` per the skill, `<MotionConfig reducedMotion="user">` | 10, 11 |
| Smooth scroll that is disabled under reduced motion, plus room for a fixed navbar (`scroll-margin-top`) | 8 |
| `src/data/profile.js` with `name`, `role`, `pitch`, `photo`, `photoAlt`, `resumeUrl`, `cta` | 13 |
| `public/resume.pdf` and a profile photo placeholder | 14 |
| `matchMedia` stub in `src/test/setup.js` | Already present (no work) |

`heroSequence` and `floatLoop` are **left to the Hero plan** (its Task 2), so that `motion.js` here matches the skill exactly.

## Reuse
- `vite-project/src/test/setup.js`: already stubs `matchMedia`, `IntersectionObserver` and `scrollTo`. Reuse it for the `useTheme` tests.
- `vite-project/src/App.test.jsx`: keep the smoke test and tighten it.
- `vite-project/vite.config.js`: add the Tailwind plugin next to `react()`. Keep the `test` block (`css: false` stays).
- `.claude/skills/motion-ui-animation/SKILL.md`: copy the `src/lib/motion.js` source exactly from it.

## New files
- `public/favicon.svg` (replaced): "AM" monogram on a rounded square in primary-600, readable at 16px
- `public/images/profile-placeholder.svg`: neutral SVG avatar (square, 800x800 viewBox) with a `DUMMY` comment
- `public/images/projects/*.svg`: one simple placeholder SVG per project (16:10)
- `public/resume.pdf`: one-page placeholder PDF reading "DUMMY RESUME: replace with real resume"
- `src/index.css` (rewritten): Tailwind import, `@theme` tokens, dark variant and base layer
- `src/hooks/useTheme.js`: light/dark/system theme state, persisted to `localStorage`
- `src/hooks/useTheme.test.js`: hook tests
- `src/lib/motion.js`: shared motion tokens (verbatim from the skill)
- `src/data/profile.js`, `socials.js`, `skills.js`, `experience.js`, `projects.js`: dummy content
- `src/data/data.test.js`: shape tests for the data files
- `src/components/layout/.gitkeep`, `src/components/ui/.gitkeep`, `src/sections/.gitkeep`: keep the empty folders in git

## Tasks
Run `npm run lint`, `npm run test:run` and `npm run build` from `vite-project/` before every commit.

### Step 1: Housekeeping
1. [ ] **Rename the package.** In `package.json`, set `"name": "portfolio"` and run `npm install` so `package-lock.json` picks up the new name. Commit: `chore: rename package to portfolio`.
2. [ ] **Remove the demo.** Delete `src/App.css`, `src/assets/react.svg`, `src/assets/vite.svg`, `src/assets/hero.png` and `public/icons.svg`, and delete `src/assets/` if it is now empty. Replace `App.jsx` with a minimal placeholder: `<main id="main">` containing one `<h1>` (temporary text, e.g. "Portfolio coming soon"). Strip the demo rules from `src/index.css` for now (it is rewritten in task 6). Update `App.test.jsx` so it asserts that `getByRole('main')` is in the document. Also delete the stale `dist/` folder, which is build output. Commit: `chore: remove vite demo content`.
3. [ ] **Set up `index.html` metadata and favicon.** Add:
   - `<title>Alex Morgan · SAP UI5 / Fiori Consultant</title>` (dummy) and a `<meta name="description">` of 150–160 characters
   - `og:type`, `og:title`, `og:description`, `og:site_name` and `og:locale`; `twitter:card="summary_large_image"`, `twitter:title` and `twitter:description`
   - leave `og:url` and `og:image` as an HTML comment `<!-- TODO(deploy): absolute og:url / og:image -->`, because they need an absolute URL and the host is not chosen yet
   - two `theme-color` metas: `media="(prefers-color-scheme: light)"` with the light surface colour and `(prefers-color-scheme: dark)` with the dark surface colour
   - `<meta name="color-scheme" content="light dark">`
   
   Replace `public/favicon.svg` with the monogram. Commit: `feat: add page metadata and monogram favicon`.

### Step 2: Styling and motion foundation
4. [ ] **Create the folder structure.** Add `src/components/layout`, `src/components/ui`, `src/sections`, `src/data`, `src/hooks` and `src/lib`. Put a `.gitkeep` in any folder that stays empty after this plan. Commit: `chore: add source folder structure`.
5. [ ] **Install Tailwind.** Run `npm i -D tailwindcss @tailwindcss/vite`, register `tailwindcss()` in the `vite.config.js` plugins, and start `src/index.css` with `@import "tailwindcss";`. Smoke-check by adding a utility class in `App.jsx` and confirming it renders in `npm run dev`. Commit: `build: add tailwind css v4`.
6. [ ] **Add colour tokens** in `src/index.css`:
   - `@theme`: `--color-primary-50…950`, a Fiori Horizon-inspired blue scale anchored at **600 = `#0070F2`**. Suggested values: 50 `#EBF5FF`, 100 `#D6EBFF`, 200 `#ADD5FF`, 300 `#75B6FF`, 400 `#3D94FA`, 500 `#1A80F5`, 600 `#0070F2`, 700 `#005AC4`, 800 `#00489E`, 900 `#00387A`, 950 `#00234D`.
   - `@theme`: `--color-accent-50…950`, a complementary teal anchored at **500 = `#0FA3A3`** (it echoes Horizon's teal accents and pairs well with blue). Fine-tune the scale so that 600 or darker on white passes 4.5:1.
   - Semantic surface tokens that switch in dark mode: define raw variables on `:root` and `.dark` (`--surface`, `--surface-muted`, `--surface-raised`, `--fg`, `--fg-muted`, `--border`), then expose them with `@theme inline { --color-surface: var(--surface); … }` so that utilities like `bg-surface` and `text-fg` work. Suggested values: light surface `#F5F6F7`, raised `#FFFFFF`, fg `#1D2D3E`; dark surface `#0E1620`, raised `#16212E`, fg `#EAECEE`.
   - Check that body text, muted text and primary-on-surface pass WCAG AA in both themes. Record the ratios in the commit body.
   
   Commit: `feat: add brand and surface theme tokens`.
7. [ ] **Add fonts.** Run `npm i @fontsource-variable/sora @fontsource-variable/inter` (both self-hosted, so there are no third-party requests). Import them in `main.jsx`. In `@theme`, set `--font-display: "Sora Variable", ui-sans-serif, system-ui, sans-serif;` and `--font-sans: "Inter Variable", ui-sans-serif, system-ui, sans-serif;`. Use `--font-sans` for body text and `font-display` for headings. Commit: `feat: add display and body fonts`.
8. [ ] **Add dark variant and base styles.** Add `@custom-variant dark (&:where(.dark, .dark *));`. In `@layer base`:
   - `html` gets `bg-surface text-fg font-sans antialiased` and `color-scheme: light` (`dark` under `.dark`)
   - `@media (prefers-reduced-motion: no-preference) { html { scroll-behavior: smooth; } }`
   - `:root { --nav-height: 4rem; }` and `[id] { scroll-margin-top: var(--nav-height); }`
   - a visible `:focus-visible` outline using primary-600 (primary-400 in dark)
   
   Commit: `feat: add dark variant, smooth scroll and base styles`.
9. [ ] **Add `useTheme` with no flash on load.**
   - Add an inline `<script>` in the `<head>` of `index.html`, before any CSS. It reads `localStorage.theme` (`"light" | "dark"`, absent means system). If the stored value is `"dark"`, or nothing is stored and `matchMedia('(prefers-color-scheme: dark)')` matches, it adds `dark` to `<html>`. Wrap the body in try/catch.
   - `src/hooks/useTheme.js` returns `{ theme, resolvedTheme, setTheme, toggleTheme }`. `theme` is `'light' | 'dark' | 'system'`. `setTheme('system')` removes the key. The hook toggles the `.dark` class on `document.documentElement` and listens to `matchMedia` `change` events while the theme is `'system'`. The storage key (`'theme'`) is exported as a constant and must match the inline script.
   - Tests (`useTheme.test.js`, using `renderHook`): defaults to system/light with the stub; `setTheme('dark')` adds the class and persists; `toggleTheme` flips the theme; `'system'` clears storage. Clear `localStorage` and the class in `afterEach`.
   
   Commit: `feat: add useTheme hook with no-flash dark mode`.
10. [ ] **Install `motion` and add tokens.** Run `npm i motion react-icons`. Create `src/lib/motion.js` with the code block from the skill, verbatim. Commit: `feat: add motion tokens and react-icons`.
11. [ ] **Wrap the app in `MotionConfig`.** In `App.jsx`, wrap the tree in `<MotionConfig reducedMotion="user">`. `App.test.jsx` should still pass. Commit: `feat: respect reduced motion app-wide`.

### Step 3: Data layer (dummy content)
Every data file starts with:
```js
// DUMMY CONTENT — replace with real info
```
All names, companies, clients and links are fictional. Emails use `@example.com` and links use `#` or `https://example.com/...`. Never use real company or client names.

12. [ ] **Add `socials.js`.** Export an array of `{ id, label, href, icon }` for LinkedIn, GitHub, SAP Community and Email. `icon` is the react-icons component name as a string (e.g. `'FaLinkedin'`, `'FaGithub'`, `'SiSap'`, `'FaEnvelope'`). The consumer maps names to components, so data files stay free of JSX. The email entry uses `mailto:alex.morgan@example.com`. Commit: `feat(data): add dummy socials`.
13. [ ] **Add `profile.js`.** Export a default object with:
    - `name: 'Alex Morgan'`, `role: 'SAP UI5 / Fiori Consultant'`, `tagline` (one short line), `pitch` (1–2 sentences)
    - `location` (generic, e.g. "Remote · Europe"), `email: 'alex.morgan@example.com'`, `yearsOfExperience: 7`
    - `photo: '/images/profile-placeholder.svg'`, `photoAlt`, `resumeUrl: '/resume.pdf'`
    - `cta: { projects: 'View Projects', resume: 'Download Resume' }`
    
    These names match what the Hero plan expects. Commit: `feat(data): add dummy profile`.
14. [ ] **Add placeholder assets.** Create `public/images/profile-placeholder.svg` (a neutral silhouette or initials, using no brand colours that would clash in dark mode) and `public/resume.pdf` (a valid minimal one-page PDF, hand-written or generated once; check that it opens in a browser). Commit: `chore: add placeholder profile image and resume`.
15. [ ] **Add `skills.js`.** Export an array of groups `{ id, title, items: [{ name, level? }] }`:
    - **SAP UI5 / Fiori**: SAPUI5, Fiori Elements, Fiori Launchpad, SAP BTP, CAP, OData V2/V4, SAP Gateway, ABAP RAP (basics), SAP Business Application Studio / Web IDE
    - **Frontend**: JavaScript, TypeScript, React, HTML, CSS
    - **Tools**: Git, CI/CD, Jira, plus 1–2 more (e.g. Postman, npm)
    
    Commit: `feat(data): add dummy skills`.
16. [ ] **Add `experience.js`.** Export 3–4 roles `{ id, company, role, location, start, end, summary, highlights: [], tech: [] }`, newest first, using made-up companies (e.g. "Northwind Consulting Group", "Bluepeak Digital", "Helix Enterprise Solutions"). Use ISO `YYYY-MM` dates and `end: null` for the current role. The roles should show a plausible progression from UI5 developer to Fiori consultant. Commit: `feat(data): add dummy experience`.
17. [ ] **Add `projects.js`.** Export 4–6 projects `{ id, title, summary, tags: [], category, image, imageAlt, links: { demo: '#', repo: '#' } }` with fictional Fiori apps (e.g. purchase-order approval app, Fiori Elements list report for maintenance orders, CAP-based leave-request app on BTP, Launchpad content and theming rollout, OData V4 analytics overview page). `category` values (e.g. `'Fiori Elements'`, `'Freestyle UI5'`, `'BTP / CAP'`) let 5.5 filter on them. Add one placeholder SVG per project under `public/images/projects/`. Commit: `feat(data): add dummy projects`.
18. [ ] **Add data tests.** In `src/data/data.test.js`: each collection is non-empty; ids are unique; required fields are non-empty strings; every `profile` field the Hero uses exists; every project `image` and `profile.photo` starts with `/`. Commit: `test(data): validate data shapes`.
19. [ ] **Verify.** Run lint, tests and build. In `npm run dev`, check: no flash on hard reload in dark OS mode; the theme persists across reloads; fonts load from the bundle (Network tab shows no Google requests); the favicon shows. Update Progress.md (owned by the implementer, tester and reviewer agents).

## Data needed (from user, later; dummy content is used until then)
- Real name, role, tagline, pitch, location, contact email, years of experience
- Real social URLs (LinkedIn, GitHub, SAP Community profile)
- Real skills list, roles (company names you're comfortable publishing) and 3–6 projects with screenshots and links (or "private/NDA" notes)
- Profile photo and resume PDF
- Monogram letters for the favicon once the real name is known
- Production URL and an OG image (1200x630) for `og:url` / `og:image`

## Risks / open questions
- **Dummy content leaking to production:** every file carries the `DUMMY CONTENT` header. Add a pre-deploy check in Step 8 (e.g. grep for `DUMMY CONTENT` and fail the build).
- **The no-flash script and the hook can drift:** both must use the same storage key and logic. Export the key constant and mention the inline script in a comment in `useTheme.js`.
- **The inline script and a future CSP:** an inline script needs a hash or nonce if a Content-Security-Policy is added at deploy time.
- **`SiSap` availability:** check the icon exists in the installed `react-icons` version. If it doesn't, fall back to a generic icon (e.g. `FaUsers`) for SAP Community.
- **Contrast:** `#0070F2` on white is close to the AA limit for small text. Use primary-700 for small text links in light mode if the check fails.
- **Fiori/SAP branding:** the palette is only *inspired by* Horizon. Don't use SAP logos or the "72" typeface.
- **Hand-written PDF:** a minimal PDF with wrong xref offsets may still open in browsers but fail strict viewers. Generate it with a tool if possible.
- Open: Should the theme toggle offer three states (light/dark/system) or two? The hook supports both; Navbar 4.1 decides.
- Open: Should Sora/Inter be the final pairing? Alternatives are Plus Jakarta Sans/Inter or Manrope/Inter.
