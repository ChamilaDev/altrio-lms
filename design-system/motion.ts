// Shared motion presets for motion/react. Copy to src/lib/motion.ts.
// Wrap the app in <MotionConfig reducedMotion="user">. Animate only transform and opacity.
export const ease = [0.2, 0.8, 0.2, 1] as const;

/** Page sections: fade up 12px */
export const rise = {
  hidden: { opacity: 0, y: 12 },
  show: (delay = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.45, ease, delay } }),
};

/** Grids and lists: children stagger 50 ms */
export const stagger = (step = 0.05) => ({ hidden: {}, show: { transition: { staggerChildren: step } } });

/** Dialogs, toasts, "code valid" card, quiz explanation */
export const pop = {
  hidden: { opacity: 0, scale: 0.98, y: 6 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.25, ease } },
  exit: { opacity: 0, scale: 0.98, transition: { duration: 0.15 } },
};

/** Card hover lift */
export const lift = { whileHover: { y: -2 }, transition: { duration: 0.2, ease } };

/** Bars / progress fill: use with style={{ originX: 0 }} */
export const growX = { hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 1, ease } } };

/** Floating preview cards on the sign-in panel */
export const float = (duration = 6, delay = 0) => ({
  animate: { y: [0, -10, 0] },
  transition: { duration, delay, repeat: Infinity, ease: "easeInOut" as const },
});

export const inView = { once: true, margin: "0px 0px -10% 0px" } as const;
