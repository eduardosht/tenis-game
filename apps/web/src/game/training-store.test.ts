import { beforeEach, describe, expect, it } from "vitest";
import { getTrainingAccuracy, useTrainingStore } from "./training-store";

describe("local training controls and stats", () => {
  beforeEach(() => {
    useTrainingStore.getState().reset();
  });

  it("calculates accuracy from successful hits and errors", () => {
    expect(getTrainingAccuracy(0, 0)).toBe(0);
    expect(getTrainingAccuracy(2, 1)).toBe(67);
  });

  it("tracks shot quality and misses without changing launcher settings", () => {
    const store = useTrainingStore.getState();
    const originalSpeed = store.launcherSpeed;

    store.registerHit("Perfect");
    store.registerHit("Good");
    store.registerMiss();

    expect(useTrainingStore.getState()).toMatchObject({
      hits: 2,
      errors: 1,
      perfectHits: 1,
      goodHits: 1,
      lastFeedback: "Miss",
      launcherSpeed: originalSpeed,
    });
  });

  it("keeps training options interactive and resettable", () => {
    const store = useTrainingStore.getState();
    store.setLauncherSpeed(18);
    store.setInfiniteStamina(false);
    store.setPanelOpen(false);

    expect(useTrainingStore.getState()).toMatchObject({
      launcherSpeed: 18,
      infiniteStamina: false,
      panelOpen: false,
    });

    useTrainingStore.getState().reset();
    expect(useTrainingStore.getState()).toMatchObject({
      infiniteStamina: true,
      panelOpen: true,
      hits: 0,
      errors: 0,
    });
  });

  it("switches between the three local training modes", () => {
    const store = useTrainingStore.getState();
    store.setMode("serve");
    expect(useTrainingStore.getState().mode).toBe("serve");
    useTrainingStore.getState().setMode("robot");
    expect(useTrainingStore.getState().mode).toBe("robot");
    useTrainingStore.getState().reset();
    expect(useTrainingStore.getState().mode).toBe("rally");
  });
});
