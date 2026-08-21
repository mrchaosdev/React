/** Single source of truth for motion timing. Blueprint §18. */
export const animation = {
  duration: {
    fast: 0.15,
    normal: 0.3,
    slow: 0.6,
    hero: 1,
  },
  delay: {
    stagger: 0.04,
    staggerSlow: 0.08,
  },
  spring: {
    soft: { type: "spring", stiffness: 120, damping: 20 } as const,
    snappy: { type: "spring", stiffness: 300, damping: 25 } as const,
    bouncy: { type: "spring", stiffness: 400, damping: 12 } as const,
    lazy: { type: "spring", stiffness: 60, damping: 18 } as const,
  },
  ease: {
    out: [0.16, 1, 0.3, 1] as const,
    inOut: [0.65, 0, 0.35, 1] as const,
    back: [0.34, 1.56, 0.64, 1] as const,
  },
} as const;

export const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

export const staggerContainer = (stagger = animation.delay.stagger) => ({
  hidden: {},
  visible: { transition: { staggerChildren: stagger } },
});
