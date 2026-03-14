let audioCtx = null;

function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  return audioCtx;
}

export function hapticTap() {
  try { navigator.vibrate?.(10); } catch {}
}

export function hapticSuccess() {
  try { navigator.vibrate?.([15, 50, 15]); } catch {}
  playTone(1200, 0.08, 0.15);
}

export function hapticComplete() {
  try { navigator.vibrate?.([200, 100, 200]); } catch {}
  playTone(880, 0.2, 0.3);
  setTimeout(() => playTone(1100, 0.15, 0.25), 300);
}

function playTone(freq, duration, volume = 0.2) {
  try {
    const ctx = getAudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = freq;
    gain.gain.value = volume;
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {}
}
