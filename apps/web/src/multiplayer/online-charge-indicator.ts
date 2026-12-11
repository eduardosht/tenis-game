export type ViewportPoint = Readonly<{ x: number; y: number }>;

export function isProjectedPointVisible(x: number, y: number, depth: number): boolean {
  return Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(depth) &&
    x >= -1 && x <= 1 && y >= -1 && y <= 1 && depth >= -1 && depth <= 1;
}

export function projectToViewport(
  x: number,
  y: number,
  width: number,
  height: number,
): ViewportPoint | null {
  if (
    !Number.isFinite(x) || !Number.isFinite(y) ||
    !Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0
  ) return null;
  return { x: (x + 1) * width / 2, y: (1 - y) * height / 2 };
}
