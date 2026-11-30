'use strict';
/* Sound for Lullock: nothing recorded, nothing fetched. A low hum made of
   two soft oscillators, and one gentle chime each time a star settles.
   The hum gets quieter as the night gets darker, and never louder.
   Everything is guarded: in a browser without audio it simply stays silent. */
function lullockSound() {
  let context = null;
  let humGain = null;
  let started = false;
  let muted = false;

  function ensure() {
    if (context) return true;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return false;
      context = new AudioContextClass();
      const lowpass = context.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 420;
      humGain = context.createGain();
      humGain.gain.value = 0;
      lowpass.connect(humGain);
      humGain.connect(context.destination);
      const first = context.createOscillator();
      first.type = 'sine';
      first.frequency.value = 110;
      first.connect(lowpass);
      first.start();
      const second = context.createOscillator();
      second.type = 'triangle';
      second.frequency.value = 164.8;
      second.connect(lowpass);
      second.start();
      return true;
    } catch (error) {
      context = null;
      return false;
    }
  }

  function start() {
    if (started) return;
    if (!ensure()) return;
    started = true;
    try {
      if (context.state === 'suspended') context.resume();
      humGain.gain.setTargetAtTime(0.045, context.currentTime, 1.5);
    } catch (error) {
      /* Silence is always acceptable. */
    }
  }

  /* quiet goes 0 (bright opening) to 1 (deep night); the hum fades with it. */
  function setQuiet(quiet) {
    if (!started || !humGain) return;
    try {
      const level = muted ? 0 : 0.045 * (1 - quiet * 0.85);
      humGain.gain.setTargetAtTime(level, context.currentTime, 0.8);
    } catch (error) {
      /* Silence is always acceptable. */
    }
  }

  function chime() {
    if (!started || muted || !context) return;
    try {
      const now = context.currentTime;
      const voice = context.createOscillator();
      voice.type = 'sine';
      voice.frequency.setValueAtTime(880, now);
      voice.frequency.exponentialRampToValueAtTime(659.3, now + 1.2);
      const gain = context.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.09, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.6);
      voice.connect(gain);
      gain.connect(context.destination);
      voice.start(now);
      voice.stop(now + 1.7);
    } catch (error) {
      /* Silence is always acceptable. */
    }
  }

  function toggleMute() {
    muted = !muted;
    setQuiet(0);
    return muted;
  }

  return { start, setQuiet, chime, toggleMute, isMuted: () => muted };
}
