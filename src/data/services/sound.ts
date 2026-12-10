let context: AudioContext | undefined;

/** iOS only allows sound after a tap, so this runs whenever a set is ticked. */
export function unlockSound(): void {
  try {
    // Newer iOS: play the beep over music instead of pausing it.
    const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
    if (session) session.type = 'transient';
    context ??= new AudioContext();
    if (context.state !== 'running') void context.resume();
  } catch {
    // No sound support: the visual alert still works.
  }
}

/** Three short rising beeps. */
export function playRestOver(): void {
  if (!context) return;
  const start = context.currentTime;
  [660, 660, 880].forEach((frequency, index) => {
    if (!context) return;
    const from = start + index * 0.22;
    const tone = context.createOscillator();
    const volume = context.createGain();
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.0001, from);
    volume.gain.exponentialRampToValueAtTime(0.5, from + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, from + 0.18);
    tone.connect(volume).connect(context.destination);
    tone.start(from);
    tone.stop(from + 0.2);
  });
}
