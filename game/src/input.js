'use strict';
/* Hands on the dial: drag it with the mouse, or nudge it with the arrow
   keys. The input only ever sets where the dial is heading — the world
   decides how fast it is allowed to get there, so it stays slow. */

function lullockAttachInput(canvas, world, sound) {
  const c = world.config;
  let dragging = false;
  let grabOffset = 0;

  function pointerAngle(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - (rect.width / 2);
    const y = event.clientY - rect.top - (rect.height * (c.dialCenterY / c.canvasHeight));
    return Math.atan2(y, x);
  }

  function wakeSound() {
    if (sound) sound.start();
  }

  canvas.addEventListener('pointerdown', (event) => {
    wakeSound();
    dragging = true;
    grabOffset = pointerAngle(event) - world.dialAngle;
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    world.targetAngle = pointerAngle(event) - grabOffset;
  });

  function endDrag() {
    dragging = false;
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      wakeSound();
      const step = event.key === 'ArrowLeft' ? -0.09 : 0.09;
      world.targetAngle += step;
      event.preventDefault();
    } else if (event.key === 'm' || event.key === 'M') {
      if (sound) sound.toggleMute();
    }
  });
}
