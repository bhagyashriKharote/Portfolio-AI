# Portfolio — Progress
_Last updated: 2026-12-05_

**Repo:** https://github.com/bhagyashriKharote/Portfolio-AI · **App folder:** `vite-project/` · **Workflow per item:** planner → spec → implementer → tester → reviewer → git

Status: ⬜ Not started · 🟡 In progress · 🔵 In review · ✅ Done · ⛔ Blocked

## Status overview
| Step | Item | Status | Plan | Spec | Tests | Reviewed | Commit |
|---|---|---|---|---|---|---|---|
| 0 | Tooling: skills, sub-agents, Progress.md, git, Vitest | ✅ Done | — | — | — | — | 1a3fdaf |
| 1 | Housekeeping: rename, meta/SEO, remove demo content | ✅ Done | [plan](docs/plans/foundation.md) (tasks 1–3) | [spec](docs/specs/foundation.md) (Step 1) | 99/99 ✅ | ✅ | 5101930 |
| 2 | Tailwind CSS v4, theme tokens, dark mode, folder structure | ✅ Done | [plan](docs/plans/foundation.md) (tasks 4–11) | [spec](docs/specs/foundation.md) (Step 2) | 99/99 ✅ | ✅ | 5101930 |
| 3 | Content data layer (`src/data/*.js`) | ✅ Done | [plan](docs/plans/foundation.md) (tasks 12–19) | [spec](docs/specs/foundation.md) (Step 3) | 99/99 ✅ | ✅ | 5101930 |
| 4.1 | Navbar (sticky, scroll-spy, mobile menu, theme toggle) | ✅ Done | [plan](docs/plans/navbar-footer.md) | [spec](docs/specs/navbar-footer.md) | 58/58 ✅ | ✅ | |
| 4.2 | Footer | ✅ Done | [plan](docs/plans/navbar-footer.md) | [spec](docs/specs/navbar-footer.md) | 58/58 ✅ | ✅ | |
| 5.1 | Hero section | ✅ Done | [plan](docs/plans/hero-section.md) | [spec](docs/specs/hero-section.md) | 71/71 ✅ | ✅ | d1b5a2f |
| 5.2 | About section | ⬜ Not started | | | | | |
| 5.3 | Skills section | ⬜ Not started | | | | | |
| 5.4 | Experience timeline | ⬜ Not started | | | | | |
| 5.5 | Projects grid + filter | ⬜ Not started | | | | | |
| 5.6 | Contact section + form | ⬜ Not started | | | | | |
| 6 | Polish: motion, icons, a11y, performance (Lighthouse 90+) | ⬜ Not started | | | | | |
| 7 | Quality: Prettier, lint clean, test coverage | ⬜ Not started | | | | | |
| 8 | Deploy (host TBD) | ⬜ Not started | | | | | |

## Current focus
- Steps 1–3 foundation: ✅ done and pushed (5101930). Manual browser checks from the foundation spec still open.
- 5.1 Hero: ✅ done and pushed (d1b5a2f). Open: manual checks AC 43–48 (Lighthouse, entrance timing, 360/768/1280 layout, reduced motion, contrast, blob corners); reviewer minor findings, namely mobile height at 360×740 and initials stored twice (`profile.initials` vs `getInitials`).
- 4.1 Navbar + 4.2 Footer: 🔵 implemented to [navbar-footer.md](docs/specs/navbar-footer.md); lint + build green, existing 170/170 pass. Next: tester (AC 1–59), then manual checks M1–M9.

## Log (newest first)
- 2026-12-05 · portfolio-reviewer · 4.1 Navbar + 4.2 Footer: approved, 6 findings (4 minor, 2 nit); lint + build green, 228/228; motion.js append-only and existing tests untouched (confirmed with git); M1–M9 manual, not verified
- 2026-12-05 · portfolio-tester · 4.1 Navbar + 4.2 Footer: 58 tests in 11 new files (AC 1–58; AC 59 gate: existing tests unchanged, lint + build green; M1–M9 manual), all passing; full suite 228/228; no code bugs
- 2026-12-05 · portfolio-implementer · 4.1 Navbar + 4.2 Footer: Navbar (monogram, tab-underline links via shared layoutId, header socials lg+, ThemeToggle, registry-gated Contact button, hide-on-scroll with anchor pin), MobileMenu (scrim, scroll lock, inert, Escape/resize/link close), SkipLink, Footer, useActiveSection, useHideOnScroll, data/navigation.js, lib/navigation.js, sections/sections.js registry, nav motion tokens appended to motion.js, App.jsx wired; lint + build green, 170/170 existing tests pass
- 2026-12-05 · portfolio-spec · 4.1 Navbar + 4.2 Footer: spec written (59 acceptance criteria + 9 manual checks)
- 2026-12-05 · portfolio-planner · 4.1 Navbar + 4.2 Footer: plan written
- 2026-12-05 · portfolio-git · 5.1 Hero: committed d1b5a2f, pushed to origin/main
- 2026-12-05 · portfolio-reviewer · 5.1 Hero section: approved, 3 findings (2 minor, 1 nit); lint + build green, 170/170; AC 43–48 manual, not verified
- 2026-12-05 · portfolio-tester · 5.1 Hero section: 71 tests (AC 1–42; 43–48 manual), all passing; full suite 170/170
- 2026-12-05 · portfolio-implementer · 5.1 Hero section: Hero section (#home), Button, SocialLinks, BlobPortrait (rotating blob mask + brand halo), HeroBackground (dot grid, brand fields, launchpad tiles), heroSequence/photoIn/floatLoop in motion.js, Hero mounted in App; lint + build green, 98/99 tests (App.motion.test h1 toBeVisible needs update)
- 2026-12-05 · portfolio-git · 1–3 Foundation: committed 5101930, pushed to origin/main
- 2026-12-05 · portfolio-reviewer · 1–3 Foundation: approved, 2 findings
- 2026-12-04 · portfolio-tester · 1–3 Foundation: 99 tests (79 new in 5 files), all passing; lint + build gates green, 9 woff2, no Google Fonts
- 2026-12-04 · portfolio-implementer · 1–3 Foundation: package renamed, demo removed, index.html metadata + no-flash theme script, monogram favicon, Tailwind v4 tokens/dark mode/base styles, self-hosted Sora/Inter, useTheme hook + tests, motion.js tokens, MotionConfig, dummy data files + tests, placeholder SVGs, resume.pdf, .gitattributes
- 2026-12-04 · portfolio-spec · 5.1 Hero section: spec written (48 acceptance criteria)
- 2026-12-04 · portfolio-spec · 1–3 Foundation: spec written
- 2026-12-04 · portfolio-planner · 1–3 Foundation: plan written
- 2026-12-04 · portfolio-git · Step 0 tooling: committed 1a3fdaf
- 2026-12-04 · portfolio-planner · 5.1 Hero section: plan written
- 2026-12-04 · claude · Step 0: after restart, all 6 sub-agents load, and the `frontend-design:frontend-design` skill is available
- 2026-12-04 · claude · Step 0: Vitest + RTL set up (`npm run test` / `npm run test:run`), smoke test passing; lint and build clean
- 2026-12-04 · claude · Step 0: git init, remote `origin` added, 6 sub-agents and motion-ui-animation skill created, Progress.md created

## Decisions
- 2026-12-04 · JavaScript (no TypeScript), Tailwind CSS v4, single page with scroll sections, deployment host to be decided
- 2026-12-04 · Animation library: `motion`; rules in `.claude/skills/motion-ui-animation/SKILL.md`
- 2026-12-04 · Testing: Vitest + React Testing Library
- 2026-12-04 · Git: Conventional Commits; nothing is pushed without explicit approval
- 2026-12-04 · Org delete/modify policy: agents may update Progress.md tracker columns and log lines freely (user approved for foundation and Hero work); any other change to an existing file needs the user's explicit OK
- 2026-12-05 · Navbar/Footer: two-state light/dark toggle; keep a "Home" text link (6 links) plus the logo; short footer (socials, © year + name, back-to-top, "Built with React & Tailwind"); Contact becomes a highlighted button in the bar once 5.6 exists

## Blockers / open questions
- Follow-ups from the 4.1/4.2 review (committed as-is by the user's choice), to fix in a follow-up:
  1. Navbar.jsx:34-37/54-57: closing the menu by tapping the dimmed area focuses the toggle, so the bar stays visible on touch devices until the next tap
  2. Navbar.jsx:51-57: `pointerDownRef` isn't reset in Safari or macOS Firefox, so tabbing into a hidden bar can leave the focused element off-screen (WCAG 2.4.11)
  3. Navbar.jsx:66-70: the brand link doesn't close the open mobile menu
  4. useHideOnScroll.js: no pin on `hashchange`, or on load with a hash, so the bar hides and leaves a 64px gap (shows once 5.2+ exist)
  - Nits for Step 6: `anchorY` in state re-renders every frame; the skip link isn't inert while the menu is open
- Waiting on content: name and role, bio, skills, experience, 3–6 projects (links and screenshots), social links, resume PDF, profile photo
