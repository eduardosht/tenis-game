export type MovementKeys = ReadonlySet<string>;

export type MovementCommand = Readonly<{
  direction: Readonly<{ x: number; z: number }>;
  sprint: boolean;
}>;

/** Maps keyboard state to normalized, player-local court movement. */
export function getMovementCommand(keys: MovementKeys): MovementCommand {
  const up = keys.has("w") || keys.has("arrowup");
  const down = keys.has("s") || keys.has("arrowdown");
  const left = keys.has("a") || keys.has("arrowleft");
  const right = keys.has("d") || keys.has("arrowright");
  let x = Number(right) - Number(left);
  let z = Number(down) - Number(up);
  const magnitude = Math.hypot(x, z);
  if (magnitude > 1) {
    x /= magnitude;
    z /= magnitude;
  }

  return { direction: { x, z }, sprint: keys.has("shift") };
}
