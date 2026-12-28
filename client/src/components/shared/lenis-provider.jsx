"use client";

import { ReactLenis } from "lenis/react";

// Keep wheel scrolling smooth on desktop while touch and reduced-motion stay native.
const lenisOptions = {
  lerp: 0.09,
  smoothWheel: true,
  syncTouch: false,
  gestureOrientation: "vertical",
  anchors: { offset: -80 },
  autoToggle: true,
  stopInertiaOnNavigate: true,
  respectReducedMotion: true,
};

export default function LenisProvider({ children }) {
  return (
    <ReactLenis root options={lenisOptions}>
      {children}
    </ReactLenis>
  );
}
