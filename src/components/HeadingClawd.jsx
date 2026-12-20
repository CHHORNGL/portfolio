import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import Clawd from './Clawd';
import { usePointerMotion } from '../utils/motion';

// Perch on the top stroke of each letter, including the uprights of H and N. Long rests break up patrols.
const route = [
  ['sit', 2.1, 1], ['walk', 1.8, 2], ['jump', .75, 3], ['walk', 2.6, 5],
  ['idle', 1.2, 5], ['jump', .8, 6], ['sit', 2.4, 6], ['walk', 3.8, 3],
  ['jump', .8, 2], ['walk', 2.8, 0], ['sleep', 4.7, 0], ['idle', .9, 0],
  ['walk', 1.7, 1]
];
const duration = route.reduce((sum, [, seconds]) => sum + seconds, 0);

export default function HeadingClawd({ title }) {
  const button = useRef(null);
  const geometry = useRef(null);
  const cursor = useRef(null);
  const clock = useRef(0);
  const greetingTimer = useRef();
  const [waving, setWaving] = useState(false);
  const pointer = usePointerMotion();

  useLayoutEffect(() => {
    let alive = true;
    const label = title.current;
    const measure = () => {
      if (!alive) return;
      const text = label.firstChild;
      const stage = button.current.parentElement.getBoundingClientRect();
      const range = document.createRange();
      const centers = Array.from(text.textContent, (glyph, index) => {
        range.setStart(text, index);
        range.setEnd(text, index + 1);
        const rect = range.getBoundingClientRect();
        const perch = glyph === 'H' || glyph === 'N' ? .19 : .5;
        return rect.left + rect.width * perch - stage.left;
      });
      const rect = label.getBoundingClientRect();
      const style = getComputedStyle(label);
      const cap = parseFloat(style.fontSize) * .70;
      geometry.current = { centers, top: rect.top - stage.top + (rect.height - cap) / 2 };
      button.current.style.top = geometry.current.top + 'px';
      button.current.style.left = '0';
      button.current.style.setProperty('--perch-x', centers[1] + 'px');
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(label);
    document.fonts.ready.then(measure);
    return () => { alive = false; resize.disconnect(); };
  }, [title]);

  useEffect(() => {
    if (!pointer) { cursor.current = null; return; }
    const look = (event) => {
      if (event.pointerType === 'mouse') cursor.current = event.clientX - button.current.parentElement.getBoundingClientRect().left;
    };
    const hero = button.current.closest('section');
    const reset = () => { cursor.current = null; };
    hero.addEventListener('pointermove', look, { passive: true });
    hero.addEventListener('pointerleave', reset);
    return () => { hero.removeEventListener('pointermove', look); hero.removeEventListener('pointerleave', reset); };
  }, [pointer]);
  useEffect(() => () => clearTimeout(greetingTimer.current), []);

  function pose(seconds, delta) {
    if (!waving) clock.current += delta;
    let time = clock.current % duration;
    let from = 1;
    let facing = 1;
    for (const [action, length, to] of route) {
      if (to !== from) facing = Math.sign(to - from);
      if (time < length) {
        const points = geometry.current?.centers;
        if (!points) return { action };
        const progress = time / length;
        const x = points[from] + (points[to] - points[from]) * progress;
        const y = action === 'jump' ? -Math.sin(progress * Math.PI) * 11 : 0;
        button.current.style.setProperty('--perch-x', x.toFixed(1) + 'px');
        button.current.style.setProperty('--perch-y', y.toFixed(1) + 'px');
        const gaze = cursor.current == null ? 0 : Math.sign(cursor.current - x);
        return { action, facing, gaze };
      }
      time -= length;
      from = to;
    }
    return { action: 'idle' };
  }

  return <button className="heading-clawd" type="button" ref={button} aria-label="Wave to the heading Clawd"
    onClick={() => {
      setWaving(true);
      clearTimeout(greetingTimer.current);
      greetingTimer.current = setTimeout(() => setWaving(false), 1250);
    }}>
    <Clawd variant="heading" pose={pose} greeting={waving} />
  </button>;
}
