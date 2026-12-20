import { useContext, useEffect, useLayoutEffect, useRef } from 'react';
import { MotionPaused, useSceneVisible } from './motion';

// Sprites are drawn on held frames. Only visible scenes subscribe to this clock.
const listeners = new Set();
let timer;
function subscribe(draw) {
  listeners.add(draw);
  if (listeners.size === 1) {
    timer = window.setInterval(() => {
      const now = performance.now();
      for (const listener of listeners) listener(now);
    }, 1000 / 12);
  }
  return () => {
    listeners.delete(draw);
    if (!listeners.size) clearInterval(timer);
  };
}

export function useSceneClock(ref, draw, revision) {
  const elapsed = useRef(0);
  const latest = useRef(draw);
  const paused = useContext(MotionPaused);
  const visible = useSceneVisible(ref);
  useLayoutEffect(() => { latest.current = draw; });
  useEffect(() => {
    let previous = performance.now();
    latest.current(elapsed.current, 0);
    if (paused || !visible) return;
    return subscribe((now) => {
      const delta = Math.min((now - previous) / 1000, 0.25);
      previous = now;
      elapsed.current += delta;
      latest.current(elapsed.current, delta);
    });
  }, [visible, paused, revision]);
  return visible && !paused;
}

export function segment(time, start, end) {
  return Math.max(0, Math.min(1, (time - start) / (end - start)));
}
