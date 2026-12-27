import type { DevNotesAppIdentity } from './core-types';

/** The address when it is a plain http(s) one, else null (blocks `javascript:` etc.). */
export function toSafeHttpUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

/** Trim the host-supplied identity and drop anything unusable. Null when unnamed. */
export function normalizeAppIdentity(
  app: DevNotesAppIdentity | null | undefined
): DevNotesAppIdentity | null {
  const name = typeof app?.name === 'string' ? app.name.trim() : '';
  if (!app || !name) return null;

  const description = typeof app.description === 'string' ? app.description.trim() : '';
  const url = toSafeHttpUrl(app.url);
  const repositoryUrl = toSafeHttpUrl(app.repositoryUrl);
  const appStoreUrl = toSafeHttpUrl(app.appStoreUrl);

  return {
    name,
    ...(description ? { description } : {}),
    ...(url ? { url } : {}),
    ...(repositoryUrl ? { repositoryUrl } : {}),
    ...(appStoreUrl ? { appStoreUrl } : {}),
  };
}
