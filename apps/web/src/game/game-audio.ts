export type GameSoundCue =
  | "perfect"
  | "good"
  | "miss"
  | "bounce"
  | "net"
  | "fault"
  | "out"
  | "double-bounce"
  | "time-slow"
  | "power-curve-shot"
  | "power-recovery"
  | "power-flash-dash"
  | "power-poison-shot"
  | "score-point"
  | "score-game"
  | "score-set"
  | "score-match";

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
  "power-curve-shot": { startHz: 410, endHz: 900, durationSeconds: 0.14, gain: 0.048, waveform: "triangle" },
  "power-recovery": { startHz: 330, endHz: 740, durationSeconds: 0.15, gain: 0.05, waveform: "sine" },
  "power-flash-dash": { startHz: 980, endHz: 420, durationSeconds: 0.12, gain: 0.05, waveform: "triangle" },
  "power-poison-shot": { startHz: 520, endHz: 220, durationSeconds: 0.14, gain: 0.046, waveform: "triangle" },
  "score-point": { startHz: 520, endHz: 720, durationSeconds: 0.1, gain: 0.04, waveform: "sine" },
  "score-game": { startHz: 620, endHz: 890, durationSeconds: 0.12, gain: 0.05, waveform: "triangle" },
  "score-set": { startHz: 600, endHz: 900, durationSeconds: 0.13, gain: 0.052, waveform: "sine" },
  "score-match": { startHz: 660, endHz: 990, durationSeconds: 0.15, gain: 0.06, waveform: "sine" },
};

let audioContext: AudioContext | null = null;
const samples = new Map<string, AudioBuffer>();
const files = ["footstep00", "footstep01", "chop", "dropLeather", "applause"] as const;
let mixer: GainNode | undefined;
let crowdMixer: GainNode | undefined;
let crowdVolume = 0.68;
let muted = false;
let ambienceVolume = 0.35;
let arenaActive = false;
let ambience: { source: AudioBufferSourceNode; level: GainNode } | undefined;

function syncAmbience() {
  const context = audioContext;
  const buffer = samples.get("applause");
  if (!context || !buffer) return;
  if (!arenaActive || muted || ambienceVolume === 0) {
    if (ambience) {
      const { source, level } = ambience;
      level.gain.setTargetAtTime(0, context.currentTime, 0.025);
      source.stop(context.currentTime + 0.15);
      ambience = undefined;
    }
    return;
  }
  if (!ambience) {
    // Use the steady middle portion of the public-domain crowd recording.
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = buffer.duration * 0.25;
    source.loopEnd = buffer.duration * 0.75;
    source.playbackRate.value = 0.82;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 650;
    const level = context.createGain();
    level.gain.value = 0;
    source.connect(filter).connect(level).connect(context.destination);
    source.start(0, source.loopStart);
    ambience = { source, level };
  }
  ambience.level.gain.setTargetAtTime(ambienceVolume * 0.12, context.currentTime, 0.15);
}

export function setAmbienceVolume(value: number) {
  if (Number.isFinite(value)) ambienceVolume = Math.min(1, Math.max(0, value));
  syncAmbience();
}

export function enterArenaAudio() {
  arenaActive = true;
  syncAmbience();
  return () => {
    arenaActive = false;
    syncAmbience();
  };
}

function syncMix() {
  if (mixer) mixer.gain.value = muted ? 0 : masterVolume;
  if (crowdMixer) crowdMixer.gain.value = muted ? 0 : crowdVolume;
}

export function setCrowdVolume(volume: number) {
  if (Number.isFinite(volume)) crowdVolume = Math.min(1, Math.max(0, volume));
  syncMix();
}

export function setMuted(value: boolean) {
  muted = value;
  syncAmbience();
  syncMix();
}

let nextFoot = 0;
let lastStep = -1;

function loadSamples(context: AudioContext) {
  mixer = context.createGain();
  crowdMixer = context.createGain();
  crowdMixer.connect(context.destination);
  syncMix();
  mixer.connect(context.destination);
  for (const file of files) {
    void fetch("/audio/" + file + ".ogg")
      .then(response => response.arrayBuffer())
      .then(bytes => context.decodeAudioData(bytes))
      .then(buffer => {
        samples.set(file, buffer);
        if (file === "applause") syncAmbience();
      })
      .catch(() => undefined);
  }
}

function sample(file: typeof files[number], gain: number, rate: number) {
  const buffer = samples.get(file);
  const context = audioContext;
  const channel = file === "applause" ? crowdMixer : mixer;
  if (!buffer || !context || !channel || !channel.gain.value || context.state !== "running") return false;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  const level = context.createGain();
  level.gain.value = gain;
  source.connect(level).connect(channel);
  source.start();
  return true;
}

export function playStep() {
  if (!audioContext || audioContext.currentTime - lastStep < 0.16) return;
  lastStep = audioContext.currentTime;
  sample(nextFoot++ % 2 ? "footstep00" : "footstep01", 0.22, gameTimeScale);
}

export function crowdReaction(phase: string, bounces: number) {
  if (phase === "match-over") return { gain: 0.38, duration: 5 };
  if (phase === "between-sets") return { gain: 0.32, duration: 3.5 };
  if (phase === "between-games") return { gain: 0.21, duration: 1.8 };
  if (phase === "between-points" && bounces >= 5) return { gain: 0.14, duration: 1.1 };
  return null;
}

let applause: AudioBufferSourceNode | undefined;
export function stopCrowd() {
  applause?.stop();
  applause = undefined;
}

export function playCrowd(phase: string, bounces: number) {
  const reaction = crowdReaction(phase, bounces);
  const buffer = samples.get("applause");
  const context = audioContext;
  if (!reaction || !buffer || !context || context.state !== "running" || !crowdMixer?.gain.value) return;
  stopCrowd();
  const source = context.createBufferSource();
  const envelope = context.createGain();
  const duration = Math.min(buffer.duration, reaction.duration);
  const now = context.currentTime;
  envelope.gain.setValueAtTime(0, now);
  envelope.gain.linearRampToValueAtTime(reaction.gain, now + duration * 0.08);
  envelope.gain.setValueAtTime(reaction.gain, now + duration * 0.65);
  envelope.gain.linearRampToValueAtTime(0, now + duration);
  source.buffer = buffer;
  source.connect(envelope).connect(crowdMixer);
  source.start(now, 0, duration);
  applause = source;
  source.onended = () => { if (applause === source) applause = undefined; };
}

let masterVolume = 0.68;
let gameTimeScale = 1;

export function getGameSoundVolume() {
  return masterVolume;
}

export function setGameSoundVolume(volume: number) {
  masterVolume = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : masterVolume;
  syncMix();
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

export function getAbilitySoundCue(ability: string): GameSoundCue | undefined {
  switch (ability) {
    case "curveShot": return "power-curve-shot";
    case "timeSlow": return "time-slow";
    case "recovery": return "power-recovery";
    case "flashDash": return "power-flash-dash";
    case "poisonShot": return "power-poison-shot";
    default: return undefined;
  }
}

export function getScoreSoundCue(phase: string): GameSoundCue | undefined {
  switch (phase) {
    case "between-points": return "score-point";
    case "between-games": return "score-game";
    case "between-sets": return "score-set";
    case "match-over": return "score-match";
    default: return undefined;
  }
}

export function getGameSoundSpec(cue: GameSoundCue): GameSoundSpec {
  return soundSpecs[cue];
}

/** Call only in direct response to a player gesture to satisfy browser audio policies. */
export function unlockGameAudio(): void {
  if (typeof window === "undefined" || typeof window.AudioContext === "undefined") return;
  if (!audioContext) {
    audioContext = new window.AudioContext();
    loadSamples(audioContext);
  }
  if (audioContext.state === "suspended") void audioContext.resume().catch(() => undefined);
}

export function playGameSound(cue: GameSoundCue, stroke?: string): void {
  const context = audioContext;
  if (!context || context.state !== "running" || !mixer || muted || masterVolume === 0) return;

  if (cue === "bounce" && sample("dropLeather", 0.42, gameTimeScale * 1.5)) return;
  const pitch = stroke === "smash" ? 0.9 : stroke === "serve" ? 1.05 :
    stroke === "backhand" ? 1.32 : cue === "perfect" ? 1.4 : 1.2;
  if ((cue === "good" || cue === "perfect") &&
      sample("chop", 0.5, gameTimeScale * pitch)) return;
  const spec = getGameSoundSpec(cue);
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  const now = context.currentTime;
  const end = now + spec.durationSeconds / gameTimeScale;

  oscillator.type = spec.waveform;
  oscillator.frequency.setValueAtTime(spec.startHz * gameTimeScale, now);
  oscillator.frequency.exponentialRampToValueAtTime(spec.endHz * gameTimeScale, end);
  envelope.gain.setValueAtTime(0.0001, now);
  envelope.gain.exponentialRampToValueAtTime(spec.gain, now + 0.008);
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);
  oscillator.connect(envelope);
  if (gameTimeScale < 1) {
    const lowPass = context.createBiquadFilter();
    lowPass.type = "lowpass";
    lowPass.frequency.value = 1_600;
    envelope.connect(lowPass);
    lowPass.connect(mixer);
  } else {
    envelope.connect(mixer);
  }
  oscillator.start(now);
  oscillator.stop(end + 0.005);
}
