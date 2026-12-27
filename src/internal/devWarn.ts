const warned = new Set<string>();

function isDevelopment(): boolean {
  try {
    // Bundlers replace this expression; without one, `process` may not exist.
    return process.env.NODE_ENV !== 'production';
  } catch {
    return false;
  }
}

/** Log a developer-facing warning once per page load, never in production. */
export function warnOnce(key: string, message: string): void {
  if (warned.has(key) || !isDevelopment()) return;
  warned.add(key);
  console.warn(`[DevNotes] ${message}`);
}
