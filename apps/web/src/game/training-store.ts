import { create } from "zustand";
import { trainingDefaults, withLauncherSpeed } from "@tennis-duel/game-config";
import type { HitQuality } from "@tennis-duel/game-core";

export type TrainingStore = {
  mode: "rally" | "serve" | "robot";
  launcherSpeed: number;
  infiniteStamina: boolean;
  panelOpen: boolean;
  ready: boolean;
  error: string | null;
  countdown: number;
  stamina: number;
  ballsLaunched: number;
  hits: number;
  errors: number;
  perfectHits: number;
  goodHits: number;
  lastFeedback: HitQuality | null;
  setLauncherSpeed: (speed: number) => void;
  setMode: (mode: TrainingStore["mode"]) => void;
  setInfiniteStamina: (enabled: boolean) => void;
  setPanelOpen: (open: boolean) => void;
  setReady: (ready: boolean) => void;
  setError: (error: string | null) => void;
  setCountdown: (countdown: number) => void;
  setStamina: (stamina: number) => void;
  ballLaunched: () => void;
  registerHit: (quality: Exclude<HitQuality, "Miss">) => void;
  registerMiss: () => void;
  reset: () => void;
};

const initialState = {
  mode: "rally" as const,
  launcherSpeed: trainingDefaults.ball.launcher.speed,
  infiniteStamina: true,
  panelOpen: true,
  ready: false,
  error: null,
  countdown: trainingDefaults.countdownSeconds,
  stamina: trainingDefaults.player.staminaMax,
  ballsLaunched: 0,
  hits: 0,
  errors: 0,
  perfectHits: 0,
  goodHits: 0,
  lastFeedback: null,
};

export const useTrainingStore = create<TrainingStore>((set, get) => ({
  ...initialState,
  setMode: (mode) => set({ mode }),
  setLauncherSpeed: (speed) => {
    try {
      const config = withLauncherSpeed(speed);
      set({ launcherSpeed: config.ball.launcher.speed });
    } catch {
      // The range input is bounded; ignore invalid programmatic updates.
    }
  },
  setInfiniteStamina: (enabled) => set({ infiniteStamina: enabled }),
  setPanelOpen: (open) => set({ panelOpen: open }),
  setReady: (ready) => set({ ready }),
  setError: (error) => set({ error }),
  setCountdown: (countdown) => set({ countdown }),
  setStamina: (stamina) => set({ stamina }),
  ballLaunched: () => set({ ballsLaunched: get().ballsLaunched + 1 }),
  registerHit: (quality) =>
    set((state) => ({
      hits: state.hits + 1,
      perfectHits: state.perfectHits + Number(quality === "Perfect"),
      goodHits: state.goodHits + Number(quality === "Good"),
      lastFeedback: quality,
    })),
  registerMiss: () =>
    set((state) => ({ errors: state.errors + 1, lastFeedback: "Miss" })),
  reset: () => set(initialState),
}));

export function getTrainingAccuracy(
  hits: number,
  errors: number,
): number {
  const attempts = hits + errors;
  return attempts === 0 ? 0 : Math.round((hits / attempts) * 100);
}
