/**
 * Calm & Soothing Audio Chime Synthesizer using Web Audio API.
 * Synthesizes peaceful, harmonic ambient bell tones designed to be calm, relaxing, and gentle.
 * Zero external asset dependencies. Offline-ready and cross-device compatible.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = 
    window.AudioContext || 
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  
  if (!AudioContextClass) return null;
  
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  
  return audioCtx;
}

/**
 * Pre-unlocks AudioContext on initial user touch/click for iOS/iPhone Safari audio policies.
 */
export function unlockAudio() {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

/**
 * Plays a fine, peaceful, and soothing ambient tone.
 * Uses soft sine harmonics with a gentle warm attack and a long resonant acoustic decay.
 * - 'standard': Soothing 528 Hz calm chime (relaxation & focus)
 * - 'urgent': Dual harmonic warm bell chime (528 Hz + 660 Hz)
 */
export function playNotificationChime(type: 'standard' | 'urgent' = 'standard') {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Harmonic frequencies for a gentle, warm Tibetan singing bowl / ambient bell sound
    // 528 Hz (calm fundamental) with gentle octaves and soft overtones
    const tones = type === 'urgent'
      ? [
          { freq: 528, gain: 0.12, decay: 1.4 },
          { freq: 660, gain: 0.08, decay: 1.2 },
          { freq: 1056, gain: 0.03, decay: 0.9 },
        ]
      : [
          { freq: 528, gain: 0.10, decay: 1.5 },
          { freq: 792, gain: 0.05, decay: 1.1 },
        ];

    tones.forEach(({ freq, gain: maxGain, decay }) => {
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      // Very soft, gentle attack (no sharp clicks)
      gainNode.gain.setValueAtTime(0.0001, now);
      gainNode.gain.exponentialRampToValueAtTime(maxGain, now + 0.04);
      // Long, peaceful, soothing acoustic fade-out
      gainNode.gain.exponentialRampToValueAtTime(0.0001, now + decay);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + decay + 0.05);
    });
  } catch (err) {
    console.warn('Soothing audio chime could not play:', err);
  }
}
