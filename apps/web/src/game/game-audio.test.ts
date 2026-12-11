import { describe, expect, it } from "vitest";
import {
  getGameSoundSpec,
  getHitQualitySoundCue,
  getOnlineBallSoundCue,
  type GameSoundCue,
} from "./game-audio.js";

describe("online game sound feedback", () => {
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
