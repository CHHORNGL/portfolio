import { useLayoutEffect, useRef } from 'react';
import { segment, useSceneClock } from '../utils/sceneClock';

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

function character(ctx, role, x, y, pose, beat, facing = 1) {
  const step = beat % 2;
  const coat = { coder: blue, builder: gold, dreamer: lilac }[role];
  const running = pose === 'run';
  const walking = running || pose === 'walk' || pose === 'carry';
  const sleepy = pose === 'sleep';
  ctx.save();
  ctx.translate(Math.round(x) + (facing < 0 ? 10 : 0), Math.round(y));
  ctx.scale(facing, 1);
  const box = (color, left, top, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(left, top, w, h);
  };
  box(ink, walking && step ? (running ? -2 : 0) : 2, running && step ? 9 : 10, 3, 3);
  box(ink, walking && step ? (running ? 9 : 7) : 6, 10, 3, 3);
  ctx.translate(0, sleepy ? 2 : walking ? -step : 0);
  box(coat, 2, 6, 6, sleepy ? 4 : 5);
  box('#424d69', 3, 9, 4, 2);
  heads[role].forEach((row, rowIndex) => {
    for (let i = 0; i < row.length; i++) {
      const color = palette[row[i]];
      if (color) box(color, i, rowIndex, 1, 1);
    }
  });
  if (sleepy || beat % 43 === 0) box(ink, 5, 4, 2, 1);
  if (pose === 'climb') {
    box(skin, 0, step ? 4 : 7, 2, 3);
    box(skin, 8, step ? 7 : 4, 2, 3);
    box(coat, step ? 1 : 6, 10, 3, 2);
  } else if (pose === 'cheer') {
    box(coat, 0, 5, 2, 3);
    box(skin, 0, 4, 2, 2);
    box(coat, 8, 5, 2, 3);
    box(skin, 9, 3, 2, 3);
  } else if (pose === 'hunt') {
    const hand = 6 + step;
    box(skin, 7, hand + 2, 3, 2);
    box('#8495a9', 10, hand, 2, 3);
    box('#a7e7db', 10, hand - 3, 5, 4);
    box('#43526a', 11, hand - 2, 3, 2);
  } else if (pose === 'repair') {
    const hand = 7 - step * 2;
    box(skin, 7, hand, 3, 2);
    box('#a7bfce', 10, hand - 1, 4, 2);
    box('#c6e4de', 13, hand - 2, 2, 1);
    box('#c6e4de', 13, hand + 1, 2, 1);
  } else if (pose === 'build') {
    const hand = step ? 3 : 7;
    box(skin, 7, hand, 3, 2);
    box(ink, 9, hand - 3, 1, 4);
    box('#a3b4ce', 8, hand - 4, 4, 2);
  } else {
    const hand = pose === 'type' ? 8 - step : 8;
    box(skin, 7, hand, 3, 2);
    if (pose === 'carry') {
      box('#9eafd4', 8, hand - 3, 6, 4);
      box('#87dbc0', 11, hand - 2, 2, 1);
    }
    if (running) box(skin, 1 - step, 7 + step, 3, 2);
    if (pose === 'type') box(skin, 4, 7 + step, 2, 2);
  }
  ctx.restore();
}

function drawWorkshop(canvas, time) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const width = canvas.width;
  ctx.clearRect(0, 0, width, canvas.height);
  const t = time % 25;
  const tick = Math.floor(time * 8);
  const box = (color, x, y, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const bench = Math.round(width * .43);
  const ladder = Math.round(width * .68);
  const platform = width - 34;
  const phase = (a, b) => segment(t, a, b);
  const between = (a, b) => t >= a && t < b;
  const cheer = between(20, 22.4);
  const jump = offset => cheer ? Math.max(0, 4 * Math.sin((t - 20 - offset) * Math.PI * 1.6)) : 0;
  const walk = (a, b, start, end) => (b - a) * phase(start, end);
  const repaired = t >= 16 && t < 24;
  const lamp = repaired ? '#87dbc0' : '#ec9768';

  // The upper rail lands on the folder tab. Only its empty right shoulder
  // receives the ladder, the service panel and the engineer's patrol.
  box('#7795a16e', 0, 30, width, 1);
  box('#6b929a', ladder - 1, 30, 1, 13);
  box('#6b929a', ladder + 5, 30, 1, 13);
  for (let y = 32; y < 43; y += 3) box('#8ba5ae', ladder, y, 5, 1);
  box('#738f9a', ladder - 1, 43, width - ladder, 1);
  box(ink, width - 22, 36, 17, 7);
  box('#78939f', width - 21, 37, 15, 5);
  box('#39495b', width - 20, 38, 8, 3);
  box(lamp, width - 10, 38, 2, 2);

  // A live monitor, a half-assembled module and the tester's raised bench.
  box(ink, 21, 12, 16, 11);
  box('#6b8794', 22, 13, 14, 9);
  box('#26394a', 23, 14, 12, 7);
  box('#9ae2d5', 24, 15, 6, 1);
  box('#b1c9ff', 24, 18, 2 + Math.floor(tick / 3) % 7, 1);
  box('#738697', 27, 23, 3, 2);
  box('#94aab6', 14, 25, 26, 2);
  box(ink, 16, 27, 2, 3);
  box(ink, 36, 27, 2, 3);
  box(ink, bench + 5, 25, 13, 5);
  box('#8395b1', bench + 6, 26, 10, 2);
  if (t >= 6 && t < 24) {
    box('#6d9696', bench + 6, 22, 11, 3);
    box(lamp, bench + 14, 23, 2, 1);
  }
  box('#839da7', platform - 9, 22, 39, 2);
  box('#576979', platform - 6, 24, 2, 6);
  box('#576979', width - 7, 24, 2, 6);
  box('#816f98', width - 12, 19, 8, 3);

  const coderX = 7 + walk(7, bench - 19, 3.4, 5.8) - walk(7, bench - 19, 9.2, 11.6);
  const coderAction = cheer ? 'cheer' : between(3.4, 5.8) || between(9.2, 11.6) ? 'run' : between(5.8, 9.2) ? 'hunt' : 'type';
  character(ctx, 'coder', coderX, 17 - jump(.2), coderAction, tick, between(9.2, 11.6) ? -1 : 1);

  const builderStart = bench - 11;
  const builderX = builderStart + walk(builderStart, bench - 3, 1.5, 4)
    + walk(bench - 3, ladder - 2, 7.5, 10) + walk(ladder - 2, width - 38, 11.5, 13.2)
    - walk(ladder - 2, width - 38, 16.3, 18) - walk(builderStart, ladder - 2, 22.4, 24.8);
  const descent = phase(10, 11.5) - phase(18, 19.5);
  let builderAction = 'idle';
  if (between(1.5, 4) || between(16.3, 18) || between(22.4, 24.8)) builderAction = 'walk';
  if (between(7.5, 10) || between(11.5, 13.2)) builderAction = 'carry';
  if (between(4, 7.5)) builderAction = 'build';
  if (between(10, 11.5) || between(18, 19.5)) builderAction = 'climb';
  if (between(13.2, 16.3)) builderAction = 'repair';
  if (cheer) builderAction = 'cheer';
  character(ctx, 'builder', builderX, 17 + 13 * descent - jump(0), builderAction, tick, between(16.3, 19.5) || t >= 22.4 ? -1 : 1);
  if (between(10, 11.5)) box('#9eafd4', builderX - 1, 24 + 13 * descent, 5, 3);

  const sleeping = t < 9.2 || t > 23.6;
  const testerX = platform + 6 - 12 * phase(10.2, 12) + 12 * phase(22.4, 23.6);
  const testerAction = sleeping ? 'sleep' : cheer ? 'cheer' : between(10.2, 12) || between(22.4, 23.6) ? 'walk' : 'hunt';
  const phaseName = [coderAction, builderAction, testerAction].join('/');
  if (canvas.dataset.actions !== phaseName) canvas.dataset.actions = phaseName;
  character(ctx, 'dreamer', testerX, 9 - jump(.4), testerAction, tick, between(22.4, 23.6) ? 1 : -1);
  if (sleeping) {
    const y = 3 - Math.floor(time * 2) % 3;
    box(lilac, testerX + 11, y, 3, 1);
    box(lilac, testerX + 12, y + 1, 1, 1);
    box(lilac, testerX + 11, y + 2, 3, 1);
  }
  if (between(4, 15.7)) {
    const bugX = bench - 9 + walk(bench - 9, platform - 10, 7, 12.2);
    const bugY = 28 - 8 * phase(10.8, 12) - tick % 2;
    box('#d9726b', bugX, bugY - 2, 4, 2);
    box('#efb685', bugX + 2, bugY - 3, 2, 1);
    box(ink, bugX - 1, bugY, 2, 1);
    box(ink, bugX + 3, bugY, 2, 1);
  }
  if (cheer) {
    for (let i = 0; i < 3; i++) {
      const y = 3 + (tick + i * 4) % 8;
      box([lilac, gold, '#87dbc0'][i], ladder - 11 + 9 * i, y, 2, 1);
    }
  }
}

export default function PixelWorkshop() {
  const canvas = useRef(null);
  const clock = useRef(0);
  useLayoutEffect(() => {
    const el = canvas.current;
    const resize = () => {
      el.width = Math.max(1, Math.round(el.clientWidth / 2));
      drawWorkshop(el, clock.current);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  useSceneClock(canvas, (seconds) => {
    clock.current = seconds;
    drawWorkshop(canvas.current, seconds);
  });
  return <div className="workshop-lane">
    <canvas ref={canvas} className="pixel-workshop" width="250" height="44" role="img"
      aria-label="Pixel workshop. A coder tracks a bug, a builder repairs the folder and their sleepy teammate tests the fix." />
  </div>;
}
