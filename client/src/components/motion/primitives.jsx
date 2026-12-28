"use client";

import { motion } from "framer-motion";

const easeOut = [0.22, 1, 0.36, 1];

// Fade and slide content into place on mount or when scrolled into view.
export function FadeIn({
  children,
  className,
  delay = 0,
  duration = 0.45,
  y = 16,
  inView = false,
}) {
  const visible = { opacity: 1, y: 0 };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      {...(inView
        ? { whileInView: visible, viewport: { once: true, amount: 0.12 } }
        : { animate: visible })}
      transition={{ duration, delay, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}

// Orchestrate staggered children via variant labels (initial/animate propagate in Framer Motion).
export function StaggerGroup({
  children,
  className,
  delay = 0,
  stagger = 0.08,
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: {
          transition: {
            staggerChildren: stagger,
            delayChildren: delay,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className }) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, y: 20 },
        show: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.5, ease: easeOut },
        },
      }}
    >
      {children}
    </motion.div>
  );
}
