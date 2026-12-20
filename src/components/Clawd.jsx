import { useRef } from 'react';
import { drawClawd } from '../utils/clawdSprite';
import { useSceneClock } from '../utils/sceneClock';

export default function Clawd({ variant, pose, greeting = false }) {
  const sprite = useRef(null);
  useSceneClock(sprite, (seconds, delta) => {
    const { action, facing = 1, gaze = 0 } = pose(seconds, delta);
    const state = greeting ? 'wave' : action;
    const canvas = sprite.current;
    if (canvas.dataset.action !== state) canvas.dataset.action = state;
    drawClawd(canvas, variant, state, seconds, facing, gaze);
  }, greeting);
  return <canvas ref={sprite} className="clawd-sprite" width="24" height="24" aria-hidden="true" />;
}
