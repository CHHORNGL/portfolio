import React, { useEffect, useRef, useState } from 'react';
import { motion, useAnimationControls, useMotionValue } from 'framer-motion';

const swing = { type: 'spring', stiffness: 98, damping: 6.8, mass: 0.95 };
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

export default function HangingMascot({ active }) {
  const gesture = useRef(null);
  const suppressClick = useRef(false);
  const greetingTimer = useRef();
  const [greeting, setGreeting] = useState(false);
  const tilt = useMotionValue(0);
  const lift = useMotionValue(0);
  const pendulum = useAnimationControls();
  const bounce = useAnimationControls();

  useEffect(() => {
    return () => {
      const drag = gesture.current;
      gesture.current = null;
      if (drag?.button.hasPointerCapture(drag.id)) drag.button.releasePointerCapture(drag.id);
      tilt.jump(0);
      lift.jump(0);
    };
  }, [active, tilt, lift]);
  useEffect(() => () => clearTimeout(greetingTimer.current), []);

  const nudge = (event) => {
    if (!active || event.pointerType !== 'mouse' || gesture.current || event.buttons) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const direction = event.clientX < bounds.left + bounds.width / 2 ? -1 : 1;
    pendulum.start({ rotate: 0, transition: { ...swing, velocity: direction * 38 } });
  };
  const grab = (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    suppressClick.current = false;
    if (!active) return;
    tilt.stop();
    lift.stop();
    event.currentTarget.setPointerCapture(event.pointerId);
    gesture.current = { id: event.pointerId, button: event.currentTarget, x: event.clientX,
      y: event.clientY, angle: tilt.get(), height: lift.get(), time: event.timeStamp, velocity: 0 };
  };
  const pull = (event) => {
    const drag = gesture.current;
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!suppressClick.current && Math.hypot(dx, dy) < 4) return;
    suppressClick.current = true;
    const angle = clamp(drag.angle - Math.atan2(dx, Math.max(28, 80 + dy)) * 180 / Math.PI, 50);
    drag.velocity = clamp((angle - tilt.get()) * 1000 / Math.max(8, event.timeStamp - drag.time), 220);
    drag.time = event.timeStamp;
    tilt.set(angle);
    lift.set(clamp(drag.height + dy * 0.12, 7));
  };
  const release = (event) => {
    const drag = gesture.current;
    if (drag?.id !== event.pointerId) return;
    gesture.current = null;
    if (drag.button.hasPointerCapture(drag.id)) drag.button.releasePointerCapture(drag.id);
    const velocity = event.type === 'pointerup' && event.timeStamp - drag.time < 80 ? drag.velocity : 0;
    pendulum.start({ rotate: 0, transition: { ...swing, velocity } });
    bounce.start({ y: 0, transition: swing });
  };
  const greet = (event) => {
    if (event.detail && suppressClick.current) return;
    setGreeting(true);
    clearTimeout(greetingTimer.current);
    greetingTimer.current = setTimeout(() => setGreeting(false), 850);
    if (active) {
      pendulum.start({ rotate: 0, transition: { ...swing, velocity: -95 } });
      bounce.start({ y: 0, transition: { ...swing, velocity: -85 } });
    }
  };

  return (
    <motion.div
      className="hanging-mascot"
      animate={pendulum}
      style={{ rotate: tilt }}
    >
      <span className="mascot-string" aria-hidden="true" />
      <motion.button type="button" className="mascot-touch" style={{ y: lift }} animate={bounce}
        aria-label="Play with the coffee mascot" data-greeting={greeting}
        onPointerEnter={nudge} onPointerDown={grab} onPointerMove={pull} onPointerUp={release}
        onPointerCancel={release} onLostPointerCapture={release} onClick={greet}>
        <span className="mascot-swing" aria-hidden="true">
          <svg viewBox="0 0 32 32" shapeRendering="crispEdges" aria-hidden="true">
            <path fill="#7c929b" d="M15 0h2v7h-2zM11 6h10v3H11z" />
            <path fill="#122a30" d="M7 8h17v2h3v13h-3v4h-4v3h-4v-4h-3v4H9v-6H6V11h1z" />
            <path fill="#5ce4cd" d="M9 8h13v2h3v5H7v-4h2zM8 21h15v4H8zM9 27h4v2H9zM19 27h4v2h-4z" />
            <path fill="#e0fff1" d="M10 9h8v2h-8zM8 14h16v1H8z" />
            <path fill="#285369" d="M8 15h16v6H8zM12 23h7v4h-7z" />
            <g className="mascot-eyes" fill="#b6ffed"><path d={greeting ? 'M10 16h4v2h-4zM18 16h4v2h-4z' : 'M11 16h2v3h-2zM19 16h2v3h-2z'} /></g>
            <path fill="#46b7a9" d="M5 16h3v6H5zM23 10h2v3h-2z" />
            <g className="mascot-wave">
              <path fill="#ffad79" d="M23 17h6v5h-2v2h-4zM29 18h2v3h-2z" />
              <path fill="#553329" d="M24 17h4v1h-4z" />
            </g>
          </svg>
        </span>
      </motion.button>
    </motion.div>
  );
}
