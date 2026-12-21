import { createContext, useCallback, useContext, useEffect, useState, useSyncExternalStore } from 'react';

export const reducedMotion = globalThis.window?.matchMedia('(prefers-reduced-motion: reduce)');
export const pointerMotion = globalThis.window?.matchMedia('(min-width: 768px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
export const MotionPaused = createContext(false);

export function usePointerMotion() {
  const capable = useMediaMatch(pointerMotion);
  const paused = useContext(MotionPaused);
  return capable && !paused;
}

export function useMediaMatch(media) {
  const subscribe = useCallback((notify) => {
    media.addEventListener('change', notify);
    return () => media.removeEventListener('change', notify);
  }, [media]);
  return useSyncExternalStore(subscribe, () => media.matches, () => false);
}

export function useSceneVisible(ref) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(ref.current);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [ref]);
  return visible;
}
