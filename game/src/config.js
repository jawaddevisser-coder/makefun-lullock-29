'use strict';
/* Lullock tuning: every number that sets the pace of the night lives here,
   so the feel of the session can be tuned without touching the logic. */
const LULLOCK_CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 800,
  dialCenterX: 640,
  dialCenterY: 430,
  dialRadius: 250,
  starCount: 6,
  /* The dial can never hurry: radians per second at its fastest. */
  maxTurnSpeed: 0.5,
  /* How softly the dial follows the hand (fraction of the gap per frame). */
  turnEase: 0.12,
  /* The moonbeam must rest on a sleepy star this long before it settles. */
  settleDwellSeconds: 0.9,
  /* How close the beam must be to a star, in radians, to count as resting. */
  beamRestArc: 0.18,
  /* How long a settled star takes to drift home into its socket. */
  settleDriftSeconds: 1.4,
  breathInSeconds: 4,
  breathOutSeconds: 6,
  breathsTotal: 3,
  /* How dark the end of the session gets (0 = dusk, 1 = full night). */
  dimEnd: 0.8,
  /* How fast the dark catches up with the settled stars, per second. */
  dimChase: 0.35,
  seed: 20261129,
};
