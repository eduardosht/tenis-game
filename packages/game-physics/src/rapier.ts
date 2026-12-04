import RAPIER from "@dimforge/rapier3d-compat";

export type RapierModule = typeof RAPIER;

let rapierInitialization: Promise<void> | undefined;

/** Initializes the compatibility WebAssembly module once before physics use. */
export async function loadRapier(): Promise<RapierModule> {
  if (!rapierInitialization) {
    rapierInitialization = RAPIER.init().catch((reason: unknown) => {
      rapierInitialization = undefined;
      throw reason;
    });
  }

  await rapierInitialization;
  return RAPIER;
}
