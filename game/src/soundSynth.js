// Offline procedural Web Audio synthesizer for gentle botanical game feedback.

export function createSoundSynth() {
  let ctx = null;

  function ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch {
        return null;
      }
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, endFreq, duration, type = 'sine', gainVal = 0.08) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  return {
    playWater() {
      playTone(520, 780, 0.14, 'sine', 0.06);
      setTimeout(() => playTone(640, 920, 0.12, 'triangle', 0.045), 55);
    },
    playPlant() {
      playTone(210, 140, 0.09, 'triangle', 0.07);
      setTimeout(() => playTone(340, 440, 0.08, 'sine', 0.05), 45);
    },
    playHarvest() {
      playTone(523, 659, 0.11, 'sine', 0.07);
      setTimeout(() => playTone(659, 880, 0.14, 'sine', 0.07), 70);
    },
    playCoin() {
      playTone(880, 1174, 0.1, 'triangle', 0.07);
      setTimeout(() => playTone(1174, 1568, 0.16, 'sine', 0.07), 85);
    },
    playDayTurn() {
      playTone(392, 523, 0.18, 'sine', 0.06);
      setTimeout(() => playTone(523, 659, 0.22, 'sine', 0.06), 110);
    },
  };
}
