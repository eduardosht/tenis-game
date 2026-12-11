import RAPIER from "@dimforge/rapier3d-compat";

type RapierModule = typeof RAPIER;

let rapierInitialization: Promise<RapierModule> | undefined;

/** Loads Rapier's bundled WebAssembly once before any physics API is used. */
export function loadRapier(): Promise<RapierModule> {
  if (rapierInitialization) return rapierInitialization;

  const initialization = Promise.resolve()
    .then(() => RAPIER.init())
    .then(() => RAPIER)
    .catch((reason: unknown) => {
      if (rapierInitialization === initialization) {
        rapierInitialization = undefined;
      }
      throw reason;
    });
  rapierInitialization = initialization;

  return initialization;
}
