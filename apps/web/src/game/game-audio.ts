import { updateCrowdFrame, voiceLevel, type CrowdCue, type CrowdFrame } from "./crowd-motion";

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
  | "curve-flight"
  | "poison-transfer"
  | "opponent-hit"
  | "score-point"
  | "score-game"
  | "score-set"
  | "score-match"
  | "umpire-whistle";

export type GameSoundSpec = Readonly<{
  startHz: number;
  endHz: number;
  durationSeconds: number;
  gain: number;
  waveform: OscillatorType;
}>;

const soundSpecs: Record<GameSoundCue, GameSoundSpec> = {
  "curve-flight": { startHz: 950, endHz: 460, durationSeconds: 0.15, gain: 0.04, waveform: "sine" },
  "poison-transfer": { startHz: 320, endHz: 90, durationSeconds: 0.15, gain: 0.045, waveform: "triangle" },
  "opponent-hit": { startHz: 320, endHz: 185, durationSeconds: 0.08, gain: 0.04, waveform: "triangle" },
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
  "umpire-whistle": { startHz: 2_650, endHz: 2_250, durationSeconds: 0.62, gain: 0.038, waveform: "sine" },
};

let audioContext: AudioContext | null = null;
const files = [
  "arena", "strings", "perfect", "miss", "dropLeather", "footstep00", "footstep01",
  "whistle", "applause", "slow", "clock", "curve", "swerve", "recovery", "dash", "poison", "venom", "chop",
  "crowd-oh", "crowd-oh-long",
] as const;
type Sample = typeof files[number];
const samples = new Map<Sample, AudioBuffer>();
const effects = new Set<AudioScheduledSourceNode>();
let clock: AudioBufferSourceNode | undefined;
let mixer: GainNode | undefined;
let crowdMixer: GainNode | undefined;
let crowdVolume = 0.68;
let muted = false;
let ambienceVolume = 0.35;
export const DEFAULT_MUSIC_VOLUME = 0.24;
let musicVolume = DEFAULT_MUSIC_VOLUME;
let menuMusic: HTMLAudioElement | undefined;
let menuActive = false;
let fadeTimer: number | undefined;
let arenaActive = false;
let ambience: {
  source: AudioBufferSourceNode;
  level: GainNode;
  filter: BiquadFilterNode;
  left: AnalyserNode;
  right: AnalyserNode;
} | undefined;

const voiceWindow = new Float32Array(1024);
let crowdCue: CrowdCue | undefined;

function readChannel(node: AnalyserNode) {
  node.getFloatTimeDomainData(voiceWindow);
  return voiceLevel(voiceWindow);
}

function crowdTime() {
  return audioContext?.currentTime ?? performance.now() / 1000;
}

export function readCrowdFrame(frame: CrowdFrame, reduced: boolean) {
  const active = !reduced && arenaActive;
  updateCrowdFrame(frame, crowdCue, active ? crowdTime() : 0,
    active && ambience ? readChannel(ambience.left) : 0,
    active && ambience ? readChannel(ambience.right) : 0, !active);
}

// Stream the long track separately from the decoded, time-scaled court samples.
// Reuse one player so moving between menus or leaving a match keeps the playhead.
function syncMenuMusic() {
  if (!menuActive && !menuMusic) return;
  window.clearInterval(fadeTimer);
  if (muted || !musicVolume || document.hidden || arenaActive) {
    menuMusic?.pause();
    return;
  }
  const track = menuMusic ??= new Audio("/audio/menu.ogg");
  track.loop = true;
  if (track.paused) {
    if (!menuActive) return;
    track.volume = 0.001;
    // Autoplay may be blocked. The next menu interaction retries playback.
    void track.play().catch(() => undefined);
  }
  const target = menuActive ? musicVolume : 0;
  const start = track.volume;
  if (start === target) return;
  const began = performance.now();
  const duration = menuActive ? 420 : 120;
  fadeTimer = window.setInterval(() => {
    const t = Math.min(1, (performance.now() - began) / duration);
    track.volume = start * (1 - t) + target * t;
    if (t === 1) {
      window.clearInterval(fadeTimer);
      if (!menuActive) track.pause();
    }
  }, 20);
}

export function setMusicVolume(value: number) {
  if (!Number.isFinite(value)) return;
  musicVolume = Math.min(1, Math.max(0, value));
  syncMenuMusic();
}

export function enterMenuMusic() {
  menuActive = true;
  const retry = () => {
    if (menuMusic?.paused && !menuMusic.error) syncMenuMusic();
  };
  window.addEventListener("click", retry, true);
  window.addEventListener("keydown", retry, true);
  document.addEventListener("visibilitychange", syncMenuMusic);
  syncMenuMusic();
  return () => {
    window.removeEventListener("click", retry, true);
    window.removeEventListener("keydown", retry, true);
    document.removeEventListener("visibilitychange", syncMenuMusic);
    menuActive = false;
    syncMenuMusic();
  };
}

function syncArenaSpeed() {
  if (!ambience || !audioContext) return;
  const now = audioContext.currentTime;
  ambience.source.playbackRate.setTargetAtTime(gameTimeScale, now, 0.06);
  ambience.filter.frequency.setTargetAtTime(gameTimeScale < 1 ? 650 : 6400, now, 0.06);
}

function syncAmbience() {
  const context = audioContext;
  const buffer = samples.get("arena");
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
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    const level = context.createGain();
    level.gain.value = 0;
    source.connect(filter).connect(level).connect(context.destination);
    // Passive taps before the volume control. No microphone or second output.
    const channels = context.createChannelSplitter(2);
    const left = context.createAnalyser();
    const right = context.createAnalyser();
    left.fftSize = right.fftSize = voiceWindow.length;
    filter.connect(channels);
    channels.connect(left, 0);
    channels.connect(right, 1);
    source.start();
    ambience = { source, level, filter, left, right };
    syncArenaSpeed();
  }
  ambience.level.gain.setTargetAtTime(ambienceVolume * 0.21, context.currentTime, 0.15);
}

export function setAmbienceVolume(value: number) {
  if (Number.isFinite(value)) ambienceVolume = Math.min(1, Math.max(0, value));
  syncAmbience();
}

export function enterArenaAudio() {
  arenaActive = true;
  syncMenuMusic();
  syncAmbience();
  return () => {
    arenaActive = false;
    syncAmbience();
    stopCrowd();
    for (const effect of effects) effect.stop();
    effects.clear();
    clock = undefined;
    lastStep = -1;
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
  syncMenuMusic();
  syncAmbience();
  syncMix();
}

let nextFoot = 0;
let lastStep = -1;

function loadSamples(context: AudioContext) {
  crowdMixer = context.createGain();
  crowdMixer.connect(context.destination);
  syncMix();
  for (const file of files) {
    void fetch("/audio/" + file + ".ogg")
      .then(response => {
        if (!response.ok) throw new Error(file);
        return response.arrayBuffer();
      })
      .then(bytes => context.decodeAudioData(bytes))
      .then(buffer => {
        samples.set(file, buffer);
        if (file === "arena") syncAmbience();
      })
      .catch(() => undefined);
  }
}

function trackEffect(source: AudioScheduledSourceNode) {
  effects.add(source);
  source.onended = () => effects.delete(source);
}

function sample(file: Sample, gain: number, rate = 1, delay = 0, output = mixer) {
  const buffer = samples.get(file);
  const context = audioContext;
  if (!buffer || !context || !output?.gain.value || context.state !== "running") return;
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.playbackRate.value = rate;
  const level = context.createGain();
  level.gain.value = gain;
  source.connect(level).connect(output);
  if (output === mixer) trackEffect(source);
  source.start(context.currentTime + delay);
  return source;
}

export function playStep() {
  if (!arenaActive || !audioContext || audioContext.currentTime - lastStep < 0.16) return;
  lastStep = audioContext.currentTime;
  sample(nextFoot++ % 2 ? "footstep00" : "footstep01", 0.22, gameTimeScale);
}

export function crowdReaction(phase: string, bounces: number) {
  if (phase === "match-over") return { gain: 1.05, duration: 5 };
  if (phase === "between-sets") return { gain: 0.92, duration: 3.5 };
  if (phase === "between-games") return { gain: 0.8, duration: 2.2 };
  if (phase === "between-points") return bounces >= 5
    ? { gain: 0.72, duration: 1.5 }
    : { gain: 0.52, duration: 1.05 };
  return null;
}

let applause: AudioBufferSourceNode | undefined;
let surprise: AudioBufferSourceNode | undefined;
let nextSurprise = 0;

export function playCrowdSurprise() {
  if (!arenaActive || surprise || applause) return;
  const now = crowdTime();
  if (crowdCue && now < crowdCue.start + crowdCue.duration) return;
  const clip = nextSurprise++ % 2 ? "crowd-oh-long" : "crowd-oh";
  const rate = 0.96 + Math.random() * 0.08;
  const delay = 0.14;
  const duration = (samples.get(clip)?.duration ?? 1) / rate;
  crowdCue = { kind: "surprise", start: now + delay, duration, strength: 1 };
  const source = crowdMixer && sample(clip, 0.095, rate, delay, crowdMixer);
  if (!source) return;
  surprise = source;
  source.addEventListener("ended", () => {
    if (surprise === source) surprise = undefined;
  }, { once: true });
}

export function stopCrowd() {
  crowdCue = undefined;
  applause?.stop();
  applause = undefined;
  surprise?.stop();
  surprise = undefined;
}

export function playCrowd(phase: string, bounces: number) {
  const reaction = crowdReaction(phase, bounces);
  const buffer = samples.get("applause");
  const context = audioContext;
  if (!arenaActive || !reaction) return;
  stopCrowd();
  const duration = Math.min(buffer?.duration ?? reaction.duration, reaction.duration);
  const now = crowdTime() + 0.27;
  crowdCue = { kind: "applause", start: now, duration, strength: reaction.gain };
  if (!buffer || !context || context.state !== "running" || !crowdMixer?.gain.value) return;
  const source = context.createBufferSource();
  const envelope = context.createGain();
  // Skip the quiet lead-in and vary the slice so consecutive points sound different.
  const offset = Math.min(2.1 + Math.random() * 1.3, buffer.duration - duration);
  envelope.gain.setValueAtTime(0, now);
  envelope.gain.linearRampToValueAtTime(reaction.gain, now + duration * 0.08);
  envelope.gain.setValueAtTime(reaction.gain, now + duration * 0.65);
  envelope.gain.linearRampToValueAtTime(0, now + duration);
  source.buffer = buffer;
  source.connect(envelope).connect(crowdMixer);
  source.start(now, offset, duration);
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
  syncArenaSpeed();
  if (gameTimeScale === 1) {
    clock?.stop();
    clock = undefined;
  }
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

export function getScoreSoundCues(phase: string): GameSoundCue[] {
  const scoreCue = getScoreSoundCue(phase);
  if (!scoreCue) return [];
  return ["umpire-whistle", scoreCue];
}

export function getGameSoundSpec(cue: GameSoundCue): GameSoundSpec {
  return soundSpecs[cue];
}

/** Share the effects channel without fetching the court samples on menu clicks. */
function unlockEffects() {
  if (typeof window === "undefined" || typeof window.AudioContext === "undefined") return;
  if (!audioContext) {
    // Any silent reaction before unlock was timed against performance.now().
    crowdCue = undefined;
    audioContext = new window.AudioContext();
    mixer = audioContext.createGain();
    mixer.connect(audioContext.destination);
    syncMix();
  }
  if (audioContext.state === "suspended") void audioContext.resume().catch(() => undefined);
  return audioContext;
}

/** Call only in direct response to a player gesture to satisfy browser audio policies. */
export function unlockGameAudio(): void {
  const context = unlockEffects();
  if (context && !crowdMixer) loadSamples(context);
}

export function playButtonSound(back: boolean) {
  if (muted || masterVolume === 0) return;
  const context = unlockEffects();
  if (!context || !mixer) return;
  const now = context.currentTime;
  const end = now + (back ? 0.15 : 0.09);
  const tone = context.createOscillator();
  const level = context.createGain();
  tone.type = "triangle";
  tone.frequency.setValueAtTime(back ? 660 : 440, now);
  tone.frequency.exponentialRampToValueAtTime(back ? 330 : 740, now + (back ? 0.085 : 0.025));
  level.gain.setValueAtTime(0, now);
  level.gain.linearRampToValueAtTime(0.135, now + 0.004);
  level.gain.exponentialRampToValueAtTime(0.0001, end);
  tone.connect(level).connect(mixer);
  tone.start(now);
  tone.stop(end);
}

// The public ball direction gives away contact, but never the opponent's private hit quality.
type ShotState = { direction: number; curved: boolean; poisonedPlayer: string };

// Time Slow ends on contact. The preceding frame identifies the player who used it.
export function isPoweredContact(
  previous: { direction: number; slowDirection: number },
  current: { direction: number; curved: boolean; poisoned: boolean },
): boolean {
  return current.direction !== 0 && current.direction !== previous.direction &&
    (current.curved || current.poisoned || previous.slowDirection === current.direction);
}

export function getShotSoundCues(previous: ShotState, current: ShotState): GameSoundCue[] {
  const cues: GameSoundCue[] = [];
  if (current.direction > 0 && previous.direction <= 0) cues.push("opponent-hit");
  if (current.curved && (!previous.curved || previous.direction !== current.direction)) cues.push("curve-flight");
  if (current.poisonedPlayer && current.poisonedPlayer !== previous.poisonedPlayer) cues.push("poison-transfer");
  return cues;
}

function playSampledCue(cue: GameSoundCue, stroke?: string) {
  switch (cue) {
    case "time-slow":
      clock?.stop();
      clock = sample("clock", 0.34);
      return sample("slow", 0.35);
    case "power-curve-shot": return sample("curve", 0.24);
    case "curve-flight": return sample("swerve", 0.27);
    case "power-recovery": return sample("recovery", 0.21);
    case "power-flash-dash": return sample("dash", 0.44);
    case "power-poison-shot": return sample("poison", 0.26);
    case "poison-transfer": return sample("venom", 0.26);
    case "umpire-whistle": return sample("whistle", 0.115);
    case "miss": return sample("miss", 0.38);
    case "bounce": return sample("dropLeather", 0.35, gameTimeScale * 1.5);
    case "double-bounce": return sample("dropLeather", 0.26, 1.23);
    case "net": return sample("chop", 0.28, 0.72);
    case "opponent-hit": return sample("strings", 0.35, gameTimeScale * 0.96);
    case "good":
    case "perfect": {
      const pitch = stroke === "smash" ? 0.82 : stroke === "serve" ? 1.08 : stroke === "backhand" ? 1.14 : 1;
      const impact = sample("strings", cue === "perfect" ? 0.81 : 0.66, pitch) ?? sample("chop", 0.46, pitch);
      if (cue === "perfect") return sample("perfect", 0.24, 1, 0.035);
      return impact;
    }
  }
}

export function playGameSound(cue: GameSoundCue, stroke?: string): void {
  const context = audioContext;
  if (!arenaActive || !context || context.state !== "running" || !mixer || muted || masterVolume === 0) return;
  if (playSampledCue(cue, stroke)) return;

  // Score accents and fallback if a short sample has not decoded yet.
  const spec = getGameSoundSpec(cue);
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  const now = context.currentTime + (cue.startsWith("score-") ? 0.43 : 0);
  const end = now + spec.durationSeconds;
  oscillator.type = spec.waveform;
  oscillator.frequency.setValueAtTime(spec.startHz, now);
  oscillator.frequency.exponentialRampToValueAtTime(spec.endHz, end);
  envelope.gain.setValueAtTime(0.0001, now);
  envelope.gain.exponentialRampToValueAtTime(spec.gain, now + 0.008);
  envelope.gain.exponentialRampToValueAtTime(0.0001, end);
  oscillator.connect(envelope).connect(mixer);
  trackEffect(oscillator);
  oscillator.start(now);
  oscillator.stop(end + 0.005);
}
