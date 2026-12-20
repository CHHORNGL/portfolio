import React, { useEffect, useRef, useState } from 'react';
import { motion, useAnimationControls, useMotionValue } from 'framer-motion';

import Clawd from './Clawd';
import { useSceneVisible } from '../utils/motion';
import { segment } from '../utils/sceneClock';

const swing = { type: 'spring', stiffness: 98, damping: 6.8, mass: 0.95 };
const clamp = (value, limit) => Math.max(-limit, Math.min(limit, value));

export default function HangingMascot({ active: enabled }) {
  const rig = useRef(null);
  const onscreen = useSceneVisible(rig);
  const active = enabled && onscreen;
  const gesture = useRef(null);
  const suppressClick = useRef(false);
  const greetingTimer = useRef();
  const [greeting, setGreeting] = useState(false);
  const tilt = useMotionValue(0);
  const lift = useMotionValue(0);
  const pendulum = useAnimationControls();
  const bounce = useAnimationControls();

  function pose(seconds) {
    const t = seconds % 17;
    const climb = segment(t, 3, 5) - segment(t, 8, 10);
    rig.current.style.setProperty('--rope-length', (15 - 9 * climb).toFixed(1) + 'px');
    if (gesture.current || (t >= 3 && t < 5) || (t >= 8 && t < 10)) return { action: 'climb' };
    return { action: t >= 12 && t < 13.6 ? 'wave' : 'idle' };
  }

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
      className="hanging-mascot" data-motion-paused={!active}
      animate={pendulum}
      style={{ rotate: tilt }}
    >
      <div ref={rig} className="rope-rig">
        <motion.button type="button" className="mascot-touch" style={{ y: lift }} animate={bounce}
          aria-label="Play with the hanging Clawd" data-greeting={greeting}
          onPointerEnter={nudge} onPointerDown={grab} onPointerMove={pull} onPointerUp={release}
          onPointerCancel={release} onLostPointerCapture={release} onClick={greet}>
          <span className="mascot-swing" aria-hidden="true">
            <span className="mascot-string" />
            <Clawd variant="rope" pose={pose} greeting={greeting} />
          </span>
        </motion.button>
      </div>
    </motion.div>
  );
}
