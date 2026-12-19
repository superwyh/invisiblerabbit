let shared: AudioContext | undefined;

function audioContext() {
  try {
    const Context = window.AudioContext || (window as any).webkitAudioContext;
    if (!shared || shared.state === 'closed') shared = new Context();
    if (shared.state === 'suspended') void shared.resume().catch(() => {});
    return shared;
  } catch { return undefined; }
}

function tone(from: number, to: number, duration: number, volume = 0.05) {
  const ctx = audioContext();
  if (!ctx) return;
  const osc = ctx.createOscillator(), gain = ctx.createGain(), now = ctx.currentTime;
  osc.frequency.setValueAtTime(from, now);
  osc.frequency.exponentialRampToValueAtTime(to, now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.onended = () => { osc.disconnect(); gain.disconnect(); };
  osc.start(now);
  osc.stop(now + duration);
}
export const playClickSound = () => tone(700, 250, .045);
export const playModalOpenSound = () => tone(340, 520, .08);
