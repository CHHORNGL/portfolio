// Original 24 × 24 sprites. Coordinates are snapped before painting so the feet,
// claws, satchel clasp and eye highlights stay on the same pixel grid.
const suits = {
  rope: ['#69bdae', '#b4f6d9', '#387b78'],
  heading: ['#ef986a', '#ffe0a4', '#ac5e4e'],
  side: ['#dbac69', '#ffe4a4', '#946946']
};
const outline = '#25303c';

export function drawClawd(canvas, variant, action, time, facing = 1, gaze = 0) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const [shell, light, shade] = suits[variant];
  const frame = Math.floor(time * 8) % 6;
  const stride = [-1, -2, 0, 1, 2, 0][frame];
  const walking = action === 'walk';
  const climbing = action === 'climb';
  const resting = action === 'sit' || action === 'sleep';
  const airborne = action === 'jump';
  const happy = action === 'wave' || action === 'cheer';
  const blink = time % 4.65 > 4.44;
  const blinkOrSleep = blink || action === 'sleep';
  ctx.clearRect(0, 0, 24, 24);
  ctx.save();
  if (facing < 0) {
    ctx.translate(24, 0);
    ctx.scale(-1, 1);
  }
  const box = (color, x, y, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  // Four jointed legs. Opposite pairs plant while the other pair swings.
  for (let leg = 0; leg < 4; leg++) {
    const direction = leg % 2 ? 1 : -1;
    const step = walking || climbing ? stride * direction : 0;
    const knee = 5 + leg * 4;
    const toe = knee + (resting ? direction * 2 : step);
    const sole = resting ? 21 : airborne || (step > 0) ? 19 : 22;
    box(outline, knee, resting ? 18 : 16, 2, sole - (resting ? 18 : 16));
    box(shade, toe, sole - 3, 2, 2);
    box(outline, toe - 1, sole - 1, 4, 2);
    box(light, toe, sole - 1, 2, 1);
  }
  ctx.translate(0, resting ? 3 : walking && frame % 3 === 1 ? -1 : 0);
  // Stepped carapace, enamel badge and a pair of articulated pincers.
  box(outline, 5, 6, 14, 12);
  box(outline, 3, 8, 18, 8);
  box(shade, 4, 9, 16, 7);
  box(shell, 6, 7, 12, 10);
  box(shell, 4, 9, 16, 5);
  box(light, 6, 7, 10, 1);
  box(light, 4, 9, 3, 1);
  box(shade, 7, 16, 10, 1);
  box('#fdf5ce', 5, 12, 1, 1);
  box(light, 17, 13, 2, 1);
  // Each location has its own piece of kit.
  if (variant === 'rope') {
    box(outline, 7, 5, 10, 2);
    box('#ffbe7e', 8, 5, 6, 1);
    box(outline, 11, 3, 3, 2);
    box(light, 12, 3, 1, 2);
  } else if (variant === 'heading') {
    box(outline, 7, 4, 3, 3);
    box('#97d8c9', 5, 3, 4, 2);
    box('#ceffdc', 6, 3, 2, 1);
  } else {
    box(outline, 6, 4, 10, 3);
    box('#79beb6', 7, 4, 8, 2);
    box('#b7f0d5', 8, 4, 3, 1);
  }

  for (const eye of [8, 14]) {
    const x = eye + Math.sign(gaze) * facing;
    if (happy) {
      box(outline, x, 9, 2, 1);
      box(outline, x - 1, 10, 1, 1);
    } else {
      box(outline, x, blinkOrSleep ? 11 : 9, blinkOrSleep ? 3 : 2, blinkOrSleep ? 1 : 4);
    }
  }
  box(outline, 11, happy ? 13 : 14, happy ? 4 : 2, 1);
  if (happy) box('#ffddd3', 12, 14, 2, 1);
  const claw = (x, handY) => {
    box(outline, x === 0 ? 2 : 19, 12, 3, 2);
    box(outline, x + 1, Math.min(12, handY), 2, Math.abs(12 - handY) + 2);
    box(outline, x, handY - 2, 4, 4);
    box(shell, x + 1, handY - 1, 2, 2);
    box(light, x, handY - 3, 1, 2);
    box(light, x + 3, handY - 3, 1, 2);
  };
  claw(0, climbing ? 8 + stride : airborne ? 8 : 14 + (walking ? Math.sign(stride) : 0));
  claw(20, happy ? 7 + Math.abs(stride) : climbing ? 8 - stride : airborne ? 9 : 13);
  ctx.restore();
  if (action === 'sleep') {
    const y = 2 - Math.floor(time) % 2;
    box('#97bbc4', 19, y, 4, 1);
    box('#97bbc4', 21, y + 1, 1, 1);
    box('#97bbc4', 20, y + 2, 1, 1);
    box('#97bbc4', 19, y + 3, 4, 1);
  }
}
