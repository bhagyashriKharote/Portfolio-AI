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
