/** Where the launcher sits, as distances from the lower-left corner. */
export type LauncherPosition = { left: number; bottom: number };
export type Viewport = { width: number; height: number };

export const LAUNCHER_SIZE = 48;
/** Smallest gap to any viewport edge; leaves room for the drag handle. */
const LAUNCHER_EDGE = 12;

export const DEFAULT_LAUNCHER_POSITION: LauncherPosition = { left: 16, bottom: 16 };

const storageKey = (storagePrefix: string) => `${storagePrefix}_launcher_position`;

export function clampLauncherPosition(
  position: LauncherPosition,
  viewport: Viewport
): LauncherPosition {
  const clamp = (value: number, extent: number) =>
    Math.max(LAUNCHER_EDGE, Math.min(value, extent - LAUNCHER_SIZE - LAUNCHER_EDGE));
  return {
    left: clamp(position.left, viewport.width),
    bottom: clamp(position.bottom, viewport.height),
  };
}

/** The remembered position, or null when there is none (or storage is blocked). */
export function readLauncherPosition(storagePrefix: string): LauncherPosition | null {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey(storagePrefix)) || 'null');
    return Number.isFinite(stored?.left) && Number.isFinite(stored?.bottom)
      ? { left: stored.left, bottom: stored.bottom }
      : null;
  } catch {
    return null;
  }
}

/** Remember a position, or forget it when null. */
export function storeLauncherPosition(
  storagePrefix: string,
  position: LauncherPosition | null
): void {
  try {
    if (position) localStorage.setItem(storageKey(storagePrefix), JSON.stringify(position));
    else localStorage.removeItem(storageKey(storagePrefix));
  } catch {
    // Storage can be blocked; the launcher still moves for this page view.
  }
}
