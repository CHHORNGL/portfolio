import { useContext, useEffect, useRef } from 'react';
import { MotionPaused, useSceneVisible } from '../utils/motion';

// One drawing unit is one sprite pixel. Keep the backing store small and
// positions integral, including the arcs and the traveling builder's feet.
const ink = '#29334b';
const skin = '#ebbb95';
const gold = '#f1ad65';
const blue = '#648bff';
const lilac = '#aa90e8';
const heads = {
  coder: ['  ddddd  ', ' dbbbbdd ', ' dbddssb ', ' bbssdsb ', '  bssss  ', '   ss    '],
  builder: ['   gg    ', '  ggggg  ', ' gggwggg ', 'ggggggggg', '  sssds  ', '  sssss  '],
  dreamer: ['   pp    ', '  ppppp  ', ' pppwppp ', 'ppwwwwww ', '  sssds  ', '   ssss  ']
};
const palette = { d: ink, s: skin, b: blue, g: gold, p: lilac, w: '#c5d0ef' };

function character(ctx, role, x, y, pose, beat) {
  const step = beat % 2;
  const coat = { coder: blue, builder: gold, dreamer: lilac }[role];
  const walking = pose === 'walk';
  const sleepy = pose === 'sleep';
  ctx.save();
  ctx.translate(x, y);
  const box = (color, left, top, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(left, top, w, h);
  };
  box(ink, walking && step ? 0 : 2, 10, 3, 3);
  box(ink, walking && step ? 7 : 6, 10, 3, 3);
  ctx.translate(0, sleepy ? 2 : walking ? -step : 0);
  box(coat, 2, 6, 6, sleepy ? 4 : 5);
  box('#424d69', 3, 9, 4, 2);
  heads[role].forEach((row, rowIndex) => {
    for (let i = 0; i < row.length; i++) {
      const color = palette[row[i]];
      if (color) box(color, i, rowIndex, 1, 1);
    }
  });
  if (sleepy) box(ink, 5, 4, 2, 1);
  if (pose === 'climb') {
    box(skin, 0, step ? 4 : 7, 2, 3);
    box(skin, 8, step ? 7 : 4, 2, 3);
    box(coat, step ? 1 : 6, 10, 3, 2);
  } else if (pose === 'cheer') {
    box(coat, 0, 5, 2, 3);
    box(skin, 0, 4, 2, 2);
    box(coat, 8, 5, 2, 3);
    box(skin, 9, 3, 2, 3);
  } else if (pose === 'build') {
    const hand = step ? 3 : 7;
    box(skin, 7, hand, 3, 2);
    box(ink, 9, hand - 3, 1, 4);
    box('#a3b4ce', 8, hand - 4, 4, 2);
  } else {
    const hand = pose === 'type' ? 8 - step : 8;
    box(skin, 7, hand, 3, 2);
    if (walking) box('#9eafd4', 9, hand - 2, 4, 3);
    if (pose === 'type') box(skin, 4, 7 + step, 2, 2);
  }
  ctx.restore();
}

function drawWorkshop(ctx, tick) {
  ctx.clearRect(0, -8, 128, 36);
  const box = (color, x, y, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  // Work, deliver a part, assemble it, then wake the tester with a signal.
  const time = tick % 192;
  const phase = (start, duration) => Math.min(1, Math.max(0, (time - start) / duration));
  const climb = phase(104, 16) - phase(150, 16);
  const builderX = 45 + 24 * phase(36, 24) + 24 * phase(90, 14) - 48 * phase(166, 24);
  const walking = (time >= 36 && time < 60) || (time >= 90 && time < 104) || time >= 166;
  const cheer = time >= 124 && time < 150;
  const jump = (delay) => {
    const step = (time - 124 - delay) % 13;
    return cheer && step > 0 ? Math.round(5 * Math.sin(Math.PI * step / 13)) : 0;
  };
  box('#7888aa66', 2, 25, 124, 1);
  // Terminal, live code, and desk.
  box(ink, 19, 9, 12, 8);
  box('#546780', 20, 10, 10, 6);
  box('#9ae2d5', 21, 11, 4, 1);
  box('#b1c9ff', 21, 13, 2 + Math.floor(tick / 4) % 5, 1);
  box(ink, 24, 17, 2, 3);
  box('#8995b1', 13, 20, 20, 1);
  box(ink, 15, 21, 2, 4);
  box(ink, 30, 21, 2, 4);
  character(ctx, 'coder', 5, 12 - jump(3), cheer ? 'cheer' : 'type', tick);
  // The stack stays assembled while the team celebrates.
  box(ink, 80, 21, 11, 4);
  box('#8395b1', 81, 22, 6, 1);
  if (time >= 78 && time < 174) box('#8395b1', 81, 18, 9, 3);
  if (time >= 91 && time < 174) box('#83d6bc', 87, 19, 2, 1);
  // A service ladder connects the bench to the tester's raised platform.
  box('#63748d', 96, 13, 1, 12);
  box('#63748d', 101, 13, 1, 12);
  for (let y = 14; y < 25; y += 3) box('#8295ac', 97, y, 4, 1);
  box('#8197ad', 96, 13, 29, 2);
  box(ink, 120, 15, 2, 10);
  const action = climb > 0 && climb < 1 ? 'climb' : walking ? 'walk' : cheer ? 'cheer' : 'build';
  character(ctx, 'builder', Math.round(builderX), 12 - Math.round(12 * climb) - jump(0), action, Math.floor(tick / 3));
  const sleeping = time < 123 || time >= 159;
  character(ctx, 'dreamer', 110, -jump(6), sleeping ? 'sleep' : cheer ? 'cheer' : 'idle', tick);
  if (sleeping) {
    const y = -2 - Math.floor(tick / 5) % 4;
    box(lilac, 121, y, 3, 1);
    box(lilac, 122, y + 1, 1, 1);
    box(lilac, 121, y + 2, 3, 1);
  }
  if (time >= 119 && time < 124) {
    box('#83d6bc', 102 + (time - 119) * 2, 3 - Math.round(4 * Math.sin((time - 119) * Math.PI / 5)), 2, 2);
  }
}

export default function PixelWorkshop() {
  const canvas = useRef(null);
  const tick = useRef(0);
  const visible = useSceneVisible(canvas);
  const reduce = useContext(MotionPaused);

  useEffect(() => {
    const ctx = canvas.current.getContext('2d');
    if (!ctx || !visible) return;
    ctx.setTransform(1, 0, 0, 1, 0, 8);
    drawWorkshop(ctx, reduce ? 0 : tick.current);
    if (reduce) return;
    const timer = setInterval(() => drawWorkshop(ctx, ++tick.current), 125);
    return () => clearInterval(timer);
  }, [visible, reduce]);

  return <canvas ref={canvas} className="pixel-workshop" width="128" height="36" aria-hidden="true" />;
}
