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

// Navbar hide/show (4.1): transform only. Under MotionConfig reducedMotion="user" it snaps.
export const navReveal = {
  visible: { y: 0, transition: { duration: duration.base, ease: ease.inOut } },
  hidden: { y: "-100%", transition: { duration: duration.base, ease: ease.inOut } },
};

// Mobile menu panel: small drop + fade in, quicker fade out.
export const menuPanel = {
  hidden: { opacity: 0, y: -8 },
  show: { opacity: 1, y: 0, transition: { duration: duration.base, ease: ease.out } },
  exit: { opacity: 0, y: -8, transition: { duration: duration.fast, ease: ease.inOut } },
};

// Scrim behind the mobile menu.
export const menuScrim = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: duration.base, ease: ease.out } },
  exit: { opacity: 0, transition: { duration: duration.fast, ease: ease.inOut } },
};

// Theme toggle icon crossfade (micro-interaction, ≤ 200ms).
export const iconSwap = {
  hidden: { opacity: 0, rotate: -90, scale: 0.6 },
  show: { opacity: 1, rotate: 0, scale: 1, transition: { duration: duration.fast, ease: ease.out } },
  exit: { opacity: 0, rotate: 90, scale: 0.6, transition: { duration: duration.fast, ease: ease.inOut } },
};

// Active nav indicator (shared layoutId "nav-active").
export const indicatorTransition = ease.spring;
