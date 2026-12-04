---
name: motion-ui-animation
description: Motion design and UI animation rules for this React portfolio. Use whenever adding or changing any animation, motion, transition, scroll reveal, hover effect, micro-interaction, page-load sequence, animated SVG or motion graphic, or anything imported from "motion/react".
---

# Motion design & UI animation

Motion in this portfolio exists to **guide attention and give feedback**, not to decorate. Every animation must be quick, interruptible, and safe for people who prefer reduced motion.

## Library choice
- **`motion`** (`import { motion, AnimatePresence, useReducedMotion, MotionConfig } from "motion/react"`) for entrances, scroll reveals, sequencing, layout and exit animations.
- **Tailwind `transition-*` utilities** for simple hover/focus colour, shadow and transform changes. Don't reach for `motion` when a CSS transition is enough.
- Never add a second animation library (GSAP, anime.js, etc.) without asking.

## Shared tokens — `src/lib/motion.js`
All durations, easings and variants come from this one file. Never hard-code timing in components.

```js
export const duration = { fast: 0.15, base: 0.3, slow: 0.6 };
export const ease = {
  out: [0.22, 1, 0.36, 1],      // entrances
  inOut: [0.65, 0, 0.35, 1],    // movement between states
  spring: { type: "spring", stiffness: 300, damping: 30 },
};

export const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: duration.slow, ease: ease.out } },
};
export const fadeIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: duration.base, ease: ease.out } },
};
export const scaleIn = {
  hidden: { opacity: 0, scale: 0.95 },
  show: { opacity: 1, scale: 1, transition: { duration: duration.base, ease: ease.out } },
};
export const stagger = (step = 0.08, delay = 0) => ({
  hidden: {},
  show: { transition: { staggerChildren: step, delayChildren: delay } },
});
export const revealViewport = { once: true, amount: 0.2 };
```

## Patterns

**Scroll reveal (sections, cards)**
```jsx
<motion.section variants={stagger()} initial="hidden" whileInView="show" viewport={revealViewport}>
  <motion.h2 variants={fadeUp}>Projects</motion.h2>
  {items.map(p => <motion.article key={p.id} variants={fadeUp}>…</motion.article>)}
</motion.section>
```

**Hero entrance sequence**: name → title → pitch → CTAs → image, staggered by 80–120ms. The whole sequence must finish within **1.2s**.

**Micro-interactions**
- Buttons: `whileHover={{ y: -2 }}` and `whileTap={{ scale: 0.97 }}`, using `ease.spring`.
- Cards: lift 4px and deepen the shadow on hover (a Tailwind transition is fine).
- Links: animated underline with `scale-x` on a pseudo-element.

**Navbar**: hide on scroll down and show on scroll up (`useScroll` + `useMotionValueEvent`), using `transform` only. The active section indicator uses a shared `layoutId`.

**Motion graphics (hero background)**: subtle animated SVG shapes or gradient blobs. Use slow, looping `transform`/`opacity` animations (8–20s, `repeat: Infinity`, `repeatType: "mirror"`) at low opacity, behind the content with `aria-hidden="true"` and `pointer-events-none`. They must never reduce text contrast.

**Lists and filters**: wrap changing items in `AnimatePresence` with `mode="popLayout"` and add `layout` to items so filtering re-flows smoothly.

## Hard rules
1. **Animate only `transform` and `opacity`** (and `filter` sparingly). Never animate `width`, `height`, `top`, `left`, `margin` or `box-shadow` through motion. Use `layout` instead.
2. **Respect reduced motion.** Wrap the app in `<MotionConfig reducedMotion="user">`. For decorative loops, check `useReducedMotion()` and render static. Content must never depend on an animation to become visible.
3. **No layout shift.** Reserve space for elements before they animate in. Initial states must not change layout size.
4. **Durations:** micro-interactions ≤ 200ms, entrances 300–600ms, nothing interactive over 600ms. Only decorative background loops may be slower.
5. **Animate once.** Scroll reveals use `viewport={{ once: true }}` and don't replay when scrolling back up.
6. **Stay interruptible.** Don't block clicks or scrolling while animating, and never hide focus outlines.
7. **Performance.** Avoid animating more than about 20 elements at once. Add `will-change` only while needed.

## Review checklist
- [ ] Timings and variants are imported from `src/lib/motion.js`
- [ ] Works and stays readable with OS "reduce motion" turned on
- [ ] No CLS (check with the Lighthouse / Performance panel)
- [ ] Hero sequence finishes in ≤ 1.2s
- [ ] Decorative motion is `aria-hidden` and doesn't hurt contrast
