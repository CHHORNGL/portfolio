import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

export default function HangingMascot() {
  const anchorRef = useRef(null);
  const rawTilt = useMotionValue(0);
  const tilt = useSpring(rawTilt, { stiffness: 110, damping: 9, mass: 0.7 });

  const swingFromPointer = (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(pointer: fine)').matches) return;
    const bounds = anchorRef.current?.getBoundingClientRect();
    if (!bounds) return;
    rawTilt.set(Math.max(-16, Math.min(16, ((event.clientX - bounds.left) / bounds.width - 0.5) * 24)));
  };

  return (
    <motion.div
      ref={anchorRef}
      className="hanging-mascot"
      style={{ rotate: tilt }}
      onPointerMove={swingFromPointer}
      onPointerLeave={() => rawTilt.set(0)}
      aria-hidden="true"
    >
      <span className="mascot-string" />
      <span className="mascot-swing">
        <span className="coffee-steam coffee-steam-one" />
        <span className="coffee-steam coffee-steam-two" />
        <svg viewBox="0 0 74 74" role="presentation">
          <path d="M37 1v10" stroke="currentColor" strokeWidth="2" />
          <rect x="17" y="11" width="40" height="50" rx="17" fill="var(--surface)" stroke="rgba(125,211,252,.62)" strokeWidth="1.5" />
          <path d="M22 33h30v13a15 15 0 0 1-30 0V33Z" fill="#3455FF" />
          <path d="M52 37h4a6 6 0 0 1 0 12h-5" fill="none" stroke="#91A7FF" strokeWidth="3" strokeLinecap="round" />
          <circle cx="30" cy="27" r="2" fill="var(--text)" />
          <circle cx="43" cy="27" r="2" fill="var(--text)" />
          <path d="M33 31q3 3 6 0" fill="none" stroke="var(--text)" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M27 56h20" stroke="#F09A78" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </span>
    </motion.div>
  );
}
