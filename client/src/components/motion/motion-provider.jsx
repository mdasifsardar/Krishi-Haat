"use client";

import { MotionConfig } from "framer-motion";

// Respect the visitor's reduced-motion system preference across all motion components.
export default function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
