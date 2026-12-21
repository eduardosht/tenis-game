import { describe, expect, it, vi } from "vitest";
import { advanceCrowdPose, createCrowdFrame, crowdEnvelope, updateCrowdFrame, voiceLevel, type CrowdCue } from "./crowd-motion";
import { crowdReaction, enterArenaAudio, playCrowd, playCrowdSurprise, readCrowdFrame, stopCrowd } from "./game-audio";

describe("spectator reactions", () => {
  const clap: CrowdCue = { kind: "applause", start: 0.27, duration: 5, strength: 1 };
  const gasp: CrowdCue = { kind: "surprise", start: 0.14, duration: 1, strength: 1 };

  it("follows the attack, plateau and release of each score envelope", () => {
    for (const phase of ["between-points", "between-games", "between-sets", "match-over"]) {
      const { duration } = crowdReaction(phase, 6)!;
      const cue = { ...clap, duration };
      expect(crowdEnvelope(cue, 0.25)).toBe(0);
      expect(crowdEnvelope(cue, 0.27 + duration * 0.04)).toBeCloseTo(0.5);
      expect(crowdEnvelope(cue, 0.27 + duration * 0.6)).toBe(1);
      expect(crowdEnvelope(cue, 0.27 + duration * 1.01)).toBe(0);
    }
  });

  it("keeps conversations local and yields to a gasp, then a point", () => {
    const frame = createCrowdFrame();
    updateCrowdFrame(frame, gasp, 0.12, 0.8, 0.2, false);
    expect(frame).toMatchObject({ left: 0.8, right: 0.2, surprise: 0 });
    updateCrowdFrame(frame, gasp, 0.4, 0.8, 0.2, false);
    expect(frame).toMatchObject({ left: 0, right: 0, surprise: 1, applause: 0 });
    updateCrowdFrame(frame, clap, 1, 0.8, 0.2, false);
    expect(frame).toMatchObject({ left: 0, right: 0, surprise: 0, applause: 1 });
    updateCrowdFrame(frame, undefined, 1.1, 0, 0, false);
    expect(frame).toMatchObject({ surprise: 0, applause: 0, strength: 0 });
  });

  it("returns to a still pose for reduced motion and gates low noise", () => {
    const frame = createCrowdFrame();
    updateCrowdFrame(frame, clap, 1, 0.8, 1, true);
    expect(frame).toEqual(createCrowdFrame());
    expect(voiceLevel(new Float32Array([0.002, -0.003]))).toBe(0);
    expect(voiceLevel(new Float32Array([0.03, -0.03]))).toBeCloseTo(0.441);
    expect(voiceLevel(new Float32Array([1, -1]))).toBe(1);
  });
});

it("shares event delays without a sound device and clears reactions on exit", () => {
  const clock = vi.spyOn(performance, "now").mockReturnValue(1000);
  const frame = createCrowdFrame();
  const read = (ms: number) => {
    clock.mockReturnValue(ms);
    readCrowdFrame(frame, false);
    return frame;
  };
  const exit = enterArenaAudio();
  try {
    playCrowdSurprise();
    expect(read(1130).surprise).toBe(0);
    expect(read(1350).surprise).toBe(1);
    playCrowd("between-games", 4);
    expect(read(1600)).toMatchObject({ surprise: 0, applause: 0 });
    expect(read(1900).applause).toBe(1);
    playCrowdSurprise();
    expect(read(2150)).toMatchObject({ surprise: 0, applause: 1 });
    stopCrowd();
    expect(read(2160).applause).toBe(0);
    playCrowd("match-over", 8);
    expect(read(2900).applause).toBe(1);
  } finally {
    exit();
    clock.mockRestore();
  }
  readCrowdFrame(frame, false);
  expect(frame).toEqual(createCrowdFrame());
});

describe("spectator pose smoothing", () => {
  it("filters audio spikes and keeps the idle clock moving across repeated audio windows", () => {
    const pose = createCrowdFrame();
    const peak = { ...createCrowdFrame(), time: 2, left: 1 };
    advanceCrowdPose(pose, peak, 1 / 60);
    expect(pose.left).toBeGreaterThan(0);
    expect(pose.left).toBeLessThan(0.08);
    expect(pose.right).toBe(0);
    advanceCrowdPose(pose, peak, 1 / 60);
    expect(pose.time).toBeCloseTo(2 / 60);
    advanceCrowdPose(pose, peak, 4);
    expect(pose.time).toBeLessThan(0.09);
  });

  it("gives equal responses at 30, 60 and 120 Hz and prioritizes reactions over conversation", () => {
    function run(fps: number) {
      const pose = createCrowdFrame();
      const target = { ...createCrowdFrame(), time: 3, right: 1, applause: 1, strength: 0.8 };
      for (let i = 0; i < fps / 5; i++) advanceCrowdPose(pose, target, 1 / fps);
      return pose;
    }
    for (const fps of [30, 60, 120]) {
      const pose = run(fps);
      expect(pose.applause).toBeCloseTo(0.954, 2);
      expect(pose.right).toBeCloseTo(0.565, 2);
      advanceCrowdPose(pose, { ...createCrowdFrame(), time: 4 }, 1 / fps);
      expect(pose.applause).toBeGreaterThan(0.5);
      expect(pose.strength).toBe(0.8);
      advanceCrowdPose(pose, createCrowdFrame(), 1 / fps);
      expect(pose).toEqual(createCrowdFrame());
    }
  });
});
