// Same time base as the scheduled Web Audio sources, in seconds.
export type CrowdCue = {
  kind: "applause" | "surprise";
  start: number;
  duration: number;
  strength: number;
};

export function crowdEnvelope(cue: CrowdCue, now: number) {
  const t = (now - cue.start) / cue.duration;
  if (t <= 0 || t >= 1) return 0;
  const swell = cue.kind === "applause" ? 0.08 : 0.13;
  const release = cue.kind === "applause" ? 0.65 : 0.36;
  return Math.min(t / swell, 1, (1 - t) / (1 - release));
}

// Short windows from the two channels of the existing arena loop. Soft air
// stays below the gate, so mouths don't move at a constant oscillator speed.
export function voiceLevel(samples: Float32Array) {
  let energy = 0;
  for (let i = 0; i < samples.length; i++) energy += samples[i]! ** 2;
  return Math.min(1, Math.max(0, (Math.sqrt(energy / samples.length) - 0.009) * 21));
}

export function createCrowdFrame() {
  return { time: 0, left: 0, right: 0, applause: 0, surprise: 0, strength: 0 };
}

export type CrowdFrame = ReturnType<typeof createCrowdFrame>;

export function updateCrowdFrame(frame: CrowdFrame, cue: CrowdCue | undefined, now: number,
  left: number, right: number, reduced: boolean) {
  const amount = cue && !reduced ? crowdEnvelope(cue, now) : 0;
  frame.time = reduced ? 0 : now;
  frame.left = reduced ? 0 : left * (1 - amount);
  frame.right = reduced ? 0 : right * (1 - amount);
  frame.applause = cue?.kind === "applause" ? amount : 0;
  frame.surprise = cue?.kind === "surprise" ? amount : 0;
  frame.strength = amount && cue ? cue.strength : 0;
}

// Audio windows can change in a single frame. Give the body a slower response
// than the sound and keep idle motion on the render clock, even if audio stalls.
export function advanceCrowdPose(pose: CrowdFrame, target: CrowdFrame, delta: number) {
  if (target.time === 0) {
    Object.assign(pose, target);
    return;
  }
  const dt = Math.min(0.05, Math.max(0, delta));
  const conversation = -Math.expm1(-dt / 0.24);
  const reaction = -Math.expm1(-dt / 0.065);
  pose.time += dt;
  pose.left += (target.left - pose.left) * conversation;
  pose.right += (target.right - pose.right) * conversation;
  pose.applause += (target.applause - pose.applause) * reaction;
  pose.surprise += (target.surprise - pose.surprise) * reaction;
  // Preserve the participation level while the last claps taper off.
  if (target.applause > 0) pose.strength = target.strength;
  else if (pose.applause < 0.001) pose.strength = 0;
}
