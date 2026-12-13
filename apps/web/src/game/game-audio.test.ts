import { describe, expect, it } from "vitest";
import {
  crowdReaction,
  getGameSoundSpec,
  getHitQualitySoundCue,
  getOnlineBallSoundCue,
  type GameSoundCue,
} from "./game-audio.js";

describe("online game sound feedback", () => {
  it("keeps short rallies quiet and builds applause through match point", () => {
    expect(crowdReaction("playing", 10)).toBeNull();
    expect(crowdReaction("between-points", 4)).toBeNull();
    const reactions = ["between-points", "between-games", "between-sets", "match-over"]
      .map(phase => crowdReaction(phase, 5)!);
    for (const [i, reaction] of reactions.entries()) {
      expect(reaction.gain).toBeGreaterThan(reactions[i - 1]?.gain ?? 0);
      expect(reaction.duration).toBeGreaterThan(reactions[i - 1]?.duration ?? 0);
    }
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

  it("keeps every synthesized cue short, audible and within its intended gain cap", () => {
    const cues: GameSoundCue[] = [
      "perfect", "good", "miss", "bounce", "net", "fault", "out", "double-bounce",
    ];
    for (const cue of cues) {
      const spec = getGameSoundSpec(cue);
      expect(spec.startHz).toBeGreaterThan(0);
      expect(spec.endHz).toBeGreaterThan(0);
      expect(spec.durationSeconds).toBeGreaterThan(0);
      expect(spec.durationSeconds).toBeLessThanOrEqual(0.15);
      expect(spec.gain).toBeGreaterThan(0);
      expect(spec.gain).toBeLessThanOrEqual(0.07);
    }
  });
});
