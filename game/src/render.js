'use strict';
/* Everything the player sees, drawn on one canvas with no images and no
   fonts from the network: a dusk sky, the brass dial, the moonbeam, six
   sleepy stars, and — at the end — one slow breathing circle. */

function lullockDrawSky(ctx, world, time) {
  const c = world.config;
  const dim = world.dim;
  const top = `rgb(${Math.round(52 - dim * 34)}, ${Math.round(60 - dim * 38)}, ${Math.round(104 - dim * 62)})`;
  const bottom = `rgb(${Math.round(24 - dim * 14)}, ${Math.round(28 - dim * 16)}, ${Math.round(58 - dim * 34)})`;
  const sky = ctx.createLinearGradient(0, 0, 0, c.canvasHeight);
  sky.addColorStop(0, top);
  sky.addColorStop(1, bottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, c.canvasWidth, c.canvasHeight);

  /* The far stars, twinkling almost too slowly to notice. */
  for (const star of world.skyStars) {
    const glow = 0.35 + 0.3 * Math.sin(time * 0.4 + star.twinkle);
    ctx.globalAlpha = Math.max(0.08, glow * (1 - dim * 0.45));
    ctx.fillStyle = '#dfe6ff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  /* Two low hills, darker than the sky, so the dial has somewhere to sit. */
  ctx.fillStyle = `rgb(${Math.round(18 - dim * 8)}, ${Math.round(22 - dim * 10)}, ${Math.round(44 - dim * 22)})`;
  ctx.beginPath();
  ctx.moveTo(0, c.canvasHeight);
  ctx.lineTo(0, 690);
  ctx.quadraticCurveTo(320, 640, 640, 688);
  ctx.quadraticCurveTo(960, 730, 1280, 672);
  ctx.lineTo(1280, c.canvasHeight);
  ctx.closePath();
  ctx.fill();
}

function lullockDrawBeam(ctx, world) {
  const c = world.config;
  const cx = c.dialCenterX;
  const cy = c.dialCenterY;
  const r = c.dialRadius;
  /* The moonbeam: a soft wedge that rides the dial wherever it turns. */
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(world.dialAngle);
  const wedge = ctx.createLinearGradient(0, 0, r + 90, 0);
  wedge.addColorStop(0, 'rgba(255, 226, 160, 0.34)');
  wedge.addColorStop(1, 'rgba(255, 226, 160, 0)');
  ctx.fillStyle = wedge;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, r + 90, -0.16, 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function lullockDrawDial(ctx, world) {
  const c = world.config;
  const cx = c.dialCenterX;
  const cy = c.dialCenterY;
  const r = c.dialRadius;

  /* The brass ring. */
  ctx.save();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#8a6f4d';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#d9b98a';
  ctx.beginPath();
  ctx.arc(cx, cy, r - 8, 0, Math.PI * 2);
  ctx.stroke();

  /* Sixty quiet tick marks, one for each minute of an hour nobody counts. */
  ctx.strokeStyle = 'rgba(217, 185, 138, 0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    const long = i % 5 === 0;
    const r1 = r - (long ? 26 : 16);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * (r - 10), cy + Math.sin(a) * (r - 10));
    ctx.stroke();
  }

  /* Hollow sockets where the settled stars belong. */
  for (const star of world.stars) {
    const socket = lullockSocketPosition(world, star);
    ctx.beginPath();
    ctx.arc(socket.x, socket.y, 13, 0, Math.PI * 2);
    ctx.strokeStyle = star.settled ? '#ffe9ad' : 'rgba(223, 230, 255, 0.45)';
    ctx.lineWidth = star.settled ? 2.5 : 1.5;
    ctx.stroke();
  }

  /* The crescent piece at the end of the beam — the thing you turn. */
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(world.dialAngle);
  ctx.translate(r - 6, 0);
  ctx.fillStyle = '#ffe9ad';
  ctx.beginPath();
  ctx.arc(0, 0, 26, -Math.PI * 0.62, Math.PI * 0.62);
  ctx.arc(9, -4, 22, Math.PI * 0.55, -Math.PI * 0.55, true);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

function lullockDrawStars(ctx, world, time) {
  const c = world.config;
  for (const star of world.stars) {
    const sleep = lullockStarPosition(world, star);
    const home = lullockSocketPosition(world, star);
    let x = sleep.x;
    let y = sleep.y;
    let glow = 0.75 + 0.25 * Math.sin(time * 0.9 + star.index * 1.7);
    if (star.settled) {
      const done = 1 - star.settling / c.settleDriftSeconds;
      const eased = done * done * (3 - 2 * done);
      x = sleep.x + (home.x - sleep.x) * eased;
      y = sleep.y + (home.y - sleep.y) * eased;
      glow = 1;
    } else if (star.dwell > 0) {
      glow = 1;
      const pulse = 1 + star.dwell * 0.25;
      ctx.save();
      ctx.globalAlpha = 0.35;
      ctx.strokeStyle = '#ffe9ad';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 20 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    /* A sleepy star: a soft round body with two closed, dreaming eyes. */
    ctx.save();
    ctx.globalAlpha = Math.max(0.35, glow);
    ctx.fillStyle = star.settled ? '#ffe9ad' : '#e8ecff';
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = Math.max(0.3, glow * 0.9);
    ctx.strokeStyle = '#3a3f5e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(x - 5, y - 1, 3, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + 5, y - 1, 3, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
    ctx.restore();
  }
}

function lullockDrawBreathing(ctx, world) {
  const c = world.config;
  const cx = c.dialCenterX;
  const cy = c.dialCenterY;
  const { swell, breathingIn } = lullockBreathSwell(world);
  const radius = 44 + swell * 96;
  ctx.save();
  ctx.globalAlpha = 0.14 + swell * 0.08;
  ctx.fillStyle = '#cdd8ff';
  ctx.beginPath();
  ctx.arc(cx, cy, radius + 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = '#eef1ff';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const left = c.breathsTotal - world.breathIndex;
  const words = world.phase === 'breathing'
    ? (breathingIn ? 'breathe in…' : 'breathe out…')
    : 'goodnight.';
  ctx.save();
  /* Dark words on the pale disc, so the cue reads at a glance. */
  ctx.fillStyle = '#262a45';
  ctx.font = 'italic 36px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText(words, cx, cy + 12);
  if (world.phase === 'breathing') {
    ctx.font = '19px Georgia, "Times New Roman", serif';
    ctx.fillStyle = 'rgba(238, 241, 255, 0.6)';
    ctx.fillText(left === 1 ? 'one slow breath left' : `${left} slow breaths left`, cx, cy + 196);
  }
  ctx.restore();
}

function lullockDrawText(ctx, world) {
  const c = world.config;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(235, 230, 255, 0.92)';
  ctx.font = 'italic 600 46px Georgia, "Times New Roman", serif';
  ctx.fillText('Lullock', 48, 78);
  ctx.font = '20px Georgia, "Times New Roman", serif';
  ctx.fillStyle = 'rgba(235, 230, 255, 0.62)';
  ctx.fillText('the bedtime puzzle that dims you to sleep', 48, 108);

  ctx.textAlign = 'right';
  ctx.font = '19px Georgia, "Times New Roman", serif';
  ctx.fillStyle = 'rgba(235, 230, 255, 0.55)';
  ctx.fillText(`${world.settledCount} of ${world.stars.length} stars home`, c.canvasWidth - 48, 78);

  if (world.phase === 'turning') {
    ctx.textAlign = 'center';
    ctx.font = '21px Georgia, "Times New Roman", serif';
    ctx.fillStyle = 'rgba(235, 230, 255, 0.72)';
    ctx.fillText('Drag the dial slowly — or use ← → — and rest the moonlight on each sleepy star.', c.canvasWidth / 2, c.canvasHeight - 34);
  }
  ctx.restore();
}

function lullockRender(ctx, world, time) {
  const c = world.config;
  ctx.clearRect(0, 0, c.canvasWidth, c.canvasHeight);
  lullockDrawSky(ctx, world, time);
  lullockDrawBeam(ctx, world);
  lullockDrawDial(ctx, world);
  lullockDrawStars(ctx, world, time);

  /* The night itself, laid over the scene in one smooth sheet. */
  if (world.dim > 0.001) {
    ctx.fillStyle = `rgba(4, 6, 18, ${world.dim * 0.72})`;
    ctx.fillRect(0, 0, c.canvasWidth, c.canvasHeight);
  }

  if (world.phase === 'breathing' || world.phase === 'goodnight') {
    lullockDrawBreathing(ctx, world);
  }
  lullockDrawText(ctx, world);
}
