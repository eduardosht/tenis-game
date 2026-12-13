import { create } from "zustand";
import { trainingDefaults, withLauncherSpeed } from "@tennis-duel/game-config";
import type { HitQuality } from "@tennis-duel/game-core";
export const TRAINING_ABILITY_IDS = ["timeSlow", "curveShot", "recovery", "flashDash", "poisonShot"] as const;
export type AbilityId = (typeof TRAINING_ABILITY_IDS)[number];

export type TrainingStore = {
  mode: "rally" | "serve" | "robot";
  launcherSpeed: number;
  infiniteEnergy: boolean;
  timeSlowActive: boolean;
  infiniteStamina: boolean;
  panelOpen: boolean;
  ready: boolean;
  error: string | null;
  countdown: number;
  stamina: number;
  specialEnergy: number;
  abilityCooldowns: Record<AbilityId, number>;
  equippedAbilities: readonly AbilityId[];
  robotPoisoned: boolean;
  ballsLaunched: number;
  hits: number;
  errors: number;
  perfectHits: number;
  goodHits: number;
  lastFeedback: HitQuality | null;
  setLauncherSpeed: (speed: number) => void;
  setMode: (mode: TrainingStore["mode"]) => void;
  setInfiniteEnergy: (enabled: boolean) => void;
  setTimeSlowActive: (active: boolean) => void;
  setInfiniteStamina: (enabled: boolean) => void;
  setPanelOpen: (open: boolean) => void;
  setReady: (ready: boolean) => void;
  setError: (error: string | null) => void;
  setCountdown: (countdown: number) => void;
  setStamina: (stamina: number) => void;
  setSpecialEnergy: (energy: number) => void;
  setAbilityCooldowns: (cooldowns: Record<AbilityId, number>) => void;
  setEquippedAbilities: (abilities: readonly AbilityId[]) => void;
  setRobotPoisoned: (poisoned: boolean) => void;
  ballLaunched: () => void;
  registerHit: (quality: Exclude<HitQuality, "Miss">) => void;
  registerMiss: () => void;
  reset: () => void;
};

const initialState = {
  mode: "rally" as const,
  launcherSpeed: trainingDefaults.ball.launcher.speed,
  infiniteEnergy: true,
  timeSlowActive: false,
  infiniteStamina: true,
  panelOpen: true,
  ready: false,
  error: null,
  countdown: trainingDefaults.countdownSeconds,
  stamina: trainingDefaults.player.staminaMax,
  specialEnergy: 0,
  abilityCooldowns: { curveShot: 0, timeSlow: 0, recovery: 0, flashDash: 0, poisonShot: 0 },
  equippedAbilities: TRAINING_ABILITY_IDS,
  robotPoisoned: false,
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
  setInfiniteEnergy: (infiniteEnergy) => set({ infiniteEnergy }),
  setTimeSlowActive: (timeSlowActive) => set({ timeSlowActive }),
  setInfiniteStamina: (enabled) => set({ infiniteStamina: enabled }),
  setPanelOpen: (open) => set({ panelOpen: open }),
  setReady: (ready) => set({ ready }),
  setError: (error) => set({ error }),
  setCountdown: (countdown) => set({ countdown }),
  setStamina: (stamina) => set({ stamina }),
  setSpecialEnergy: (specialEnergy) => set({ specialEnergy: Math.max(0, Math.min(100, specialEnergy)) }),
  setAbilityCooldowns: (abilityCooldowns) => set({ abilityCooldowns }),
  setEquippedAbilities: (equippedAbilities) => set({ equippedAbilities }),
  setRobotPoisoned: (robotPoisoned) => set({ robotPoisoned }),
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
