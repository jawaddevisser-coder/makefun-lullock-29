'use strict';
/* Boot: build the night, wire the hands, and start the slow loop.
   In a screenshot state (?shot=…) the clock is held still and one frame
   is drawn, so the capture is the same every time. */

(function lullockBoot() {
  const canvas = document.getElementById('stage');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const config = LULLOCK_CONFIG;
  const deviceScale = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = config.canvasWidth * deviceScale;
  canvas.height = config.canvasHeight * deviceScale;
  ctx.scale(deviceScale, deviceScale);

  const world = lullockCreateWorld(config);
  const sound = lullockSound();
  lullockAttachInput(canvas, world, sound);

  const shot = lullockShotName();
  if (shot && lullockApplyShot(world, shot)) {
    /* Frozen moment: draw once, at a fixed time, and stop. */
    lullockRender(ctx, world, 1.7);
    return;
  }

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    lullockUpdateWorld(world, dt, sound);
    lullockRender(ctx, world, now / 1000);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
