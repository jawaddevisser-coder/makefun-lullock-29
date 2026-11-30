'use strict';
/* The night itself: one dial, six sleepy stars, and the slow walk from
   dusk to dark. There is no score, no timer and no fail state here —
   the only progress is stars settling and the room getting darker. */

function lullockShortestArc(from, to) {
  let diff = (to - from) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

function lullockCreateWorld(config) {
  const rng = lullockRandom(config.seed);
  const skyStars = [];
  for (let i = 0; i < 90; i++) {
    skyStars.push({
      x: rng.range(0, config.canvasWidth),
      y: rng.range(0, config.canvasHeight * 0.62),
      radius: rng.range(0.6, 1.9),
      twinkle: rng.range(0, Math.PI * 2),
    });
  }
  /* Six resting places spread around the dial, each with a little jitter. */
  const homeAngles = [-2.55, -1.45, -0.35, 0.75, 1.85, 2.7];
  const stars = homeAngles.map((angle, index) => ({
    index,
    homeAngle: angle + rng.range(-0.08, 0.08),
    settled: false,
    settling: 0,
    dwell: 0,
    drift: 0,
  }));
  return {
    config,
    skyStars,
    stars,
    dialAngle: -2.2,
    targetAngle: -2.2,
    settledCount: 0,
    dim: 0,
    phase: 'turning',
    breathTime: 0,
    breathIndex: 0,
    hintFades: 0,
  };
}

/* Where a star sleeps before it is settled: just outside the dial's rim. */
function lullockStarPosition(world, star) {
  const c = world.config;
  const radius = c.dialRadius + 74;
  return {
    x: c.dialCenterX + Math.cos(star.homeAngle) * radius,
    y: c.dialCenterY + Math.sin(star.homeAngle) * radius,
  };
}

/* Where a star belongs once settled: its hollow socket on the dial's rim. */
function lullockSocketPosition(world, star) {
  const c = world.config;
  const radius = c.dialRadius - 26;
  return {
    x: c.dialCenterX + Math.cos(star.homeAngle) * radius,
    y: c.dialCenterY + Math.sin(star.homeAngle) * radius,
  };
}

function lullockSettleStar(world, star, sound) {
  star.settled = true;
  star.settling = world.config.settleDriftSeconds;
  world.settledCount += 1;
  if (sound) sound.chime();
}

function lullockUpdateWorld(world, dt, sound) {
  const c = world.config;
  if (world.phase === 'goodnight') return;

  if (world.phase === 'breathing') {
    world.breathTime += dt;
    const cycle = c.breathInSeconds + c.breathOutSeconds;
    world.breathIndex = Math.floor(world.breathTime / cycle);
    if (world.breathIndex >= c.breathsTotal) world.phase = 'goodnight';
    return;
  }

  /* The dial follows the hand, but never faster than its gentle cap. */
  const gap = lullockShortestArc(world.dialAngle, world.targetAngle);
  const step = Math.max(-c.maxTurnSpeed * dt, Math.min(c.maxTurnSpeed * dt, gap * c.turnEase * 60 * dt));
  world.dialAngle += step;

  /* A star settles only when the moonbeam rests on it a while. */
  for (const star of world.stars) {
    if (star.settled) {
      if (star.settling > 0) star.settling = Math.max(0, star.settling - dt);
      continue;
    }
    const distance = Math.abs(lullockShortestArc(world.dialAngle, star.homeAngle));
    if (distance < c.beamRestArc) {
      star.dwell += dt;
      if (star.dwell >= c.settleDwellSeconds) lullockSettleStar(world, star, sound);
    } else {
      star.dwell = Math.max(0, star.dwell - dt * 2);
    }
  }

  /* The dark catches up with the settled stars, one soft step at a time. */
  const dimTarget = (world.settledCount / world.stars.length) * c.dimEnd;
  world.dim += (dimTarget - world.dim) * Math.min(1, c.dimChase * dt);
  if (sound) sound.setQuiet(world.dim / c.dimEnd);

  if (world.settledCount >= world.stars.length) {
    const allHome = world.stars.every((star) => star.settling <= 0);
    if (allHome) {
      world.phase = 'breathing';
      world.breathTime = 0;
      world.breathIndex = 0;
    }
  }
}

/* 0..1 through one breath: grows while breathing in, shrinks breathing out. */
function lullockBreathSwell(world) {
  const c = world.config;
  const cycle = c.breathInSeconds + c.breathOutSeconds;
  const inCycle = world.breathTime % cycle;
  if (inCycle < c.breathInSeconds) {
    const t = inCycle / c.breathInSeconds;
    return { swell: t * t * (3 - 2 * t), breathingIn: true };
  }
  const t = (inCycle - c.breathInSeconds) / c.breathOutSeconds;
  return { swell: 1 - t * t * (3 - 2 * t), breathingIn: false };
}
