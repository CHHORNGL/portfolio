let audioContext;

export function playUiTone() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  audioContext ??= new AudioContextClass();
  if (audioContext.state === 'suspended') audioContext.resume();

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const startAt = audioContext.currentTime;
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(620, startAt);
  oscillator.frequency.exponentialRampToValueAtTime(920, startAt + 0.055);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(0.035, startAt + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.11);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + 0.12);
}
