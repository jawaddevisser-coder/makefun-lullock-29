'use strict';
/* Screenshot states: ?shot=start | play | dim | breathe freezes the night
   at one honest moment of a session, so the screenshots the maker takes
   show the session as it goes — bright opening, mid-play, deep dim, and
   the closing breath. Nothing here is staged art: it is the same world,
   with its state set and its clock held still. */

function lullockShotName() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

function lullockSettleInstantly(world, count) {
  for (let i = 0; i < count && i < world.stars.length; i++) {
    const star = world.stars[i];
    star.settled = true;
    star.settling = 0;
    star.dwell = 0;
  }
  world.settledCount = Math.min(count, world.stars.length);
  world.dim = (world.settledCount / world.stars.length) * world.config.dimEnd;
}

function lullockApplyShot(world, name) {
  if (name === 'start') {
    world.dialAngle = -2.2;
    world.targetAngle = -2.2;
    return true;
  }
  if (name === 'play') {
    /* Two stars home, the beam resting on the third. */
    lullockSettleInstantly(world, 2);
    world.dialAngle = world.stars[2].homeAngle;
    world.targetAngle = world.dialAngle;
    return true;
  }
  if (name === 'dim') {
    /* Five stars home, the night nearly all the way down. */
    lullockSettleInstantly(world, 5);
    world.dialAngle = world.stars[5].homeAngle;
    world.targetAngle = world.dialAngle;
    return true;
  }
  if (name === 'breathe') {
    /* All six home, second breath, halfway through a slow inhale. */
    lullockSettleInstantly(world, 6);
    world.phase = 'breathing';
    world.breathTime = 12;
    world.breathIndex = 1;
    return true;
  }
  return false;
}
