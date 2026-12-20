import { describe, expect, it } from "vitest";
import {
  crowdReaction,
  getAbilitySoundCue,
  getGameSoundSpec,
  getHitQualitySoundCue,
  getOnlineBallSoundCue,
  getScoreSoundCue,
  getScoreSoundCues,
  getShotSoundCues,
  isPoweredContact,
  type GameSoundCue,
} from "./game-audio.js";

describe("online game sound feedback", () => {
  it("reacts to the powered contact once, not the activation, bounce or ordinary return", () => {
    const waiting = { direction: 0, slowDirection: 0 };
    const normal = { direction: -1, curved: false, poisoned: false };
    expect(isPoweredContact(waiting, normal)).toBe(false);
    for (const power of [{ curved: true }, { poisoned: true }, { curved: true, poisoned: true }]) {
      const shot = { ...normal, ...power };
      expect(isPoweredContact(waiting, { ...shot, direction: 0 })).toBe(false);
      expect(isPoweredContact(waiting, shot)).toBe(true);
      expect(isPoweredContact({ ...waiting, direction: -1 }, shot)).toBe(false);
    }
    expect(isPoweredContact({ direction: -1, slowDirection: 1 }, { ...normal, direction: 1 })).toBe(true);
    expect(isPoweredContact({ direction: 1, slowDirection: 1 }, normal)).toBe(false);
    expect(isPoweredContact({ direction: 1, slowDirection: -1 }, normal)).toBe(true);
  });

  it("saves applause for scoring and builds from short points through match point", () => {
    expect(crowdReaction("playing", 10)).toBeNull();
    const reactions = [crowdReaction("between-points", 4)!,
      ...["between-points", "between-games", "between-sets", "match-over"].map(phase => crowdReaction(phase, 5)!)];
    for (const [i, reaction] of reactions.entries()) {
      expect(reaction.gain).toBeGreaterThan(reactions[i - 1]?.gain ?? 0);
      expect(reaction.duration).toBeGreaterThan(reactions[i - 1]?.duration ?? 0);
    }
  });

  it("plays each remote contact, curve and poison transfer once across replicated frames", () => {
    const idle = { direction: 0, curved: false, poisonedPlayer: "" };
    const outgoing = { ...idle, direction: -1 };
    const incoming = { direction: 1, curved: true, poisonedPlayer: "player2" };
    expect(getShotSoundCues(idle, outgoing)).toEqual([]);
    expect(getShotSoundCues(outgoing, incoming)).toEqual(["opponent-hit", "curve-flight", "poison-transfer"]);
    expect(getShotSoundCues(incoming, { ...incoming })).toEqual([]);
    expect(getShotSoundCues(incoming, { ...outgoing, curved: true })).toEqual(["curve-flight"]);
    expect(getShotSoundCues(incoming, idle)).toEqual([]);
  });

  it("maps replicated ball events to effects without treating flight as an event", () => {
    expect(getOnlineBallSoundCue("bounce")).toBe("bounce");
    expect(getOnlineBallSoundCue("net")).toBe("net");
    expect(getOnlineBallSoundCue("serve_fault")).toBe("fault");
    expect(getOnlineBallSoundCue("out")).toBe("out");
    expect(getOnlineBallSoundCue("double_bounce")).toBe("double-bounce");
    expect(getOnlineBallSoundCue("flying")).toBeUndefined();
    expect(getOnlineBallSoundCue("waiting")).toBeUndefined();
  });

  it("maps authoritative hit quality to distinct local feedback", () => {
    expect(getHitQualitySoundCue("Perfect")).toBe("perfect");
    expect(getHitQualitySoundCue("Good")).toBe("good");
    expect(getHitQualitySoundCue("Miss")).toBe("miss");
    expect(getHitQualitySoundCue("unknown")).toBeUndefined();
  });

  it("maps every ability to a distinct local cue", () => {
    const cues = ["curveShot", "timeSlow", "recovery", "flashDash", "poisonShot"]
      .map(getAbilitySoundCue);
    expect(cues).toEqual([
      "power-curve-shot", "time-slow", "power-recovery", "power-flash-dash", "power-poison-shot",
    ]);
    expect(new Set(cues).size).toBe(cues.length);
    expect(getAbilitySoundCue("unknown")).toBeUndefined();
  });

  it("maps each score interval to a short, distinct cue", () => {
    const cues = ["between-points", "between-games", "between-sets", "match-over"]
      .map(getScoreSoundCue);
    expect(cues).toEqual(["score-point", "score-game", "score-set", "score-match"]);
    expect(new Set(cues).size).toBe(cues.length);
    expect(getScoreSoundCue("playing")).toBeUndefined();
    expect(getScoreSoundCues("playing")).toEqual([]);
    for (const [index, phase] of ["between-points", "between-games", "between-sets", "match-over"].entries()) {
      expect(getScoreSoundCues(phase)).toEqual(["umpire-whistle", cues[index]]);
    }
  });

  it("keeps every synthesized cue short, audible and within its intended gain cap", () => {
    const cues: GameSoundCue[] = [
      "time-slow", "curve-flight", "poison-transfer", "opponent-hit",
      "perfect", "good", "miss", "bounce", "net", "fault", "out", "double-bounce", "umpire-whistle",
      "power-curve-shot", "power-recovery", "power-flash-dash", "power-poison-shot",
      "score-point", "score-game", "score-set", "score-match",
    ];
    for (const cue of cues) {
      const spec = getGameSoundSpec(cue);
      expect(spec.startHz).toBeGreaterThan(0);
      expect(spec.endHz).toBeGreaterThan(0);
      expect(spec.durationSeconds).toBeGreaterThan(0);
      expect(spec.durationSeconds).toBeLessThanOrEqual(cue === "umpire-whistle" || cue === "time-slow" ? 0.8 : 0.15);
      expect(spec.gain).toBeGreaterThan(0);
      expect(spec.gain).toBeLessThanOrEqual(0.07);
    }
  });
});
