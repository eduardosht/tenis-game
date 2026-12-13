export type GameSoundCue =
  | "perfect"
  | "good"
  | "miss"
  | "bounce"
  | "net"
  | "fault"
  | "out"
  | "double-bounce"
  | "time-slow";

export type GameSoundSpec = Readonly<{
  startHz: number;
  endHz: number;
  durationSeconds: number;
  gain: number;
  waveform: OscillatorType;
}>;

const soundSpecs: Record<GameSoundCue, GameSoundSpec> = {
  perfect: { startHz: 880, endHz: 1_120, durationSeconds: 0.11, gain: 0.065, waveform: "sine" },
  good: { startHz: 620, endHz: 780, durationSeconds: 0.09, gain: 0.055, waveform: "triangle" },
  miss: { startHz: 260, endHz: 145, durationSeconds: 0.13, gain: 0.055, waveform: "triangle" },
  bounce: { startHz: 240, endHz: 170, durationSeconds: 0.075, gain: 0.045, waveform: "sine" },
  net: { startHz: 190, endHz: 110, durationSeconds: 0.14, gain: 0.06, waveform: "triangle" },
  fault: { startHz: 410, endHz: 250, durationSeconds: 0.12, gain: 0.055, waveform: "triangle" },
  out: { startHz: 520, endHz: 300, durationSeconds: 0.11, gain: 0.05, waveform: "sine" },
  "double-bounce": { startHz: 180, endHz: 120, durationSeconds: 0.15, gain: 0.06, waveform: "triangle" },
  "time-slow": { startHz: 720, endHz: 360, durationSeconds: 0.48, gain: 0.045, waveform: "sine" },
};

let audioContext: AudioContext | null = null;
let masterVolume = 0.68;
let gameTimeScale = 1;

export function getGameSoundVolume() {
  return masterVolume;
}

export function setGameSoundVolume(volume: number) {
  masterVolume = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : masterVolume;
}

export function setGameAudioTimeScale(scale: number) {
  gameTimeScale = Number.isFinite(scale) ? Math.min(1, Math.max(0.1, scale)) : gameTimeScale;
}

export function getOnlineBallSoundCue(event: string): GameSoundCue | undefined {
  switch (event) {
    case "bounce": return "bounce";
    case "net": return "net";
    case "serve_fault": return "fault";
    case "out": return "out";
    case "double_bounce": return "double-bounce";
    default: return undefined;
  }
}

export function getHitQualitySoundCue(quality: string): GameSoundCue | undefined {
  switch (quality) {
    case "Perfect": return "perfect";
    case "Good": return "good";
    case "Miss": return "miss";
    default: return undefined;
  }
}

export function getGameSoundSpec(cue: GameSoundCue): GameSoundSpec {
  return soundSpecs[cue];
}

/** Call only in direct response to a player gesture to satisfy browser audio policies. */
export function unlockGameAudio(): void {
  if (typeof window === "undefined" || typeof window.AudioContext === "undefined") return;
  audioContext ??= new window.AudioContext();
  if (audioContext.state === "suspended") void audioContext.resume().catch(() => undefined);
}

export function playGameSound(cue: GameSoundCue): void {
  const context = audioContext;
  if (!context || context.state !== "running" || masterVolume === 0) return;

  const spec = getGameSoundSpec(cue);
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  const now = context.currentTime;
  const end = now + spec.durationSeconds / gameTimeScale;

  oscillator.type = spec.waveform;
  oscillator.frequency.setValueAtTime(spec.startHz * gameTimeScale, now);
  oscillator.frequency.exponentialRampToValueAtTime(spec.endHz * gameTimeScale, end);
  envelope.gain.setValueAtTime(0.0001, now);
  envelope.gain.exponentialRampToValueAtTime(spec.gain * masterVolume, now + 0.008);
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);
  oscillator.connect(envelope);
  if (gameTimeScale < 1) {
    const lowPass = context.createBiquadFilter();
    lowPass.type = "lowpass";
    lowPass.frequency.value = 1_600;
    envelope.connect(lowPass);
    lowPass.connect(context.destination);
  } else {
    envelope.connect(context.destination);
  }
  oscillator.start(now);
  oscillator.stop(end + 0.005);
}
