import type { DevNotesAttachment, DevNotesUploadHandler } from '../types';

/**
 * Stores screenshots and recordings in Snap Shoot Share. Wire it into
 * DevNotesServerOptions.uploadAttachment:
 *
 *   uploadAttachment: createSnapShootShareUploadHandler({
 *     token: process.env.SSS_UPLOAD_TOKEN,
 *     baseUrl: process.env.SSS_BASE_URL, // optional
 *   })
 *
 * The token stays on the server. Without one, the `attachments` capability is
 * reported as false, so reporters are not offered a recorder that cannot save.
 *
 * Files up to RAW_UPLOAD_MAX_BYTES (under the 100 MB edge body limit) go up in
 * one request; larger ones use multipart uploads in PART_BYTES parts.
 */
export type SnapShootShareUploadOptions = {
  token: string | null | undefined;
  /** Defaults to the managed Snap Shoot Share service. */
  baseUrl?: string | null;
};

export type SnapShootShareAttachment = DevNotesAttachment & {
  storage_provider: 'sss';
  /** Player-only address, for recordings. */
  embedUrl?: string;
  key?: string;
};

const DEFAULT_BASE_URL = 'https://snap-shoot-share-api.the-portland-company.workers.dev';
const MEGABYTE = 1024 * 1024;
const RAW_UPLOAD_MAX_BYTES = 80 * MEGABYTE;
const PART_BYTES = 32 * MEGABYTE;
const MAX_RECORDING_BYTES = 150 * MEGABYTE;
const MAX_SCREENSHOT_BYTES = 10 * MEGABYTE;

const VIDEO_TYPES: Record<string, string> = { 'video/webm': 'webm', 'video/mp4': 'mp4' };
const IMAGE_TYPES: Record<string, string> = { 'image/png': 'png' };

type FetchImpl = (input: string, init?: RequestInit) => Promise<Response>;
type SssPayload = {
  key?: string;
  url?: string;
  uploadId?: string;
  etag?: string;
  partNumber?: number;
  error?: string;
  detail?: string;
} | null;
type ValidatedFile = { kind: 'recording' | 'screenshot'; ext: string; contentType: string };

/** Throws an error meant for the reporter when the file cannot be accepted. */
function validateFile(file: Blob | null): ValidatedFile {
  if (!file || typeof file.size !== 'number' || typeof file.slice !== 'function') {
    throw new Error('No file provided.');
  }
  if (file.size === 0) throw new Error('The recording is empty.');

  // Drops ";codecs=..." from the recorder's type.
  const mime = String(file.type || '').split(';')[0].trim().toLowerCase();
  if (VIDEO_TYPES[mime]) {
    if (file.size > MAX_RECORDING_BYTES) throw recordingTooLarge();
    return { kind: 'recording', ext: VIDEO_TYPES[mime], contentType: mime };
  }
  if (IMAGE_TYPES[mime]) {
    if (file.size > MAX_SCREENSHOT_BYTES) {
      throw new Error(`Screenshot is too large (max ${MAX_SCREENSHOT_BYTES / MEGABYTE} MB).`);
    }
    return { kind: 'screenshot', ext: IMAGE_TYPES[mime], contentType: mime };
  }
  throw new Error(
    'Unsupported file type. Only WebM/MP4 recordings and PNG screenshots can be attached.'
  );
}

function recordingTooLarge(): Error {
  return new Error(
    `Recording is too large (max ${MAX_RECORDING_BYTES / MEGABYTE} MB). Record a shorter clip.`
  );
}

function uploadError(res: Response, payload: SssPayload, what: string): Error {
  if (res.status === 401) return new Error('Snap Shoot Share rejected the upload token.');
  if (res.status === 402) return new Error('Snap Shoot Share storage credits are exhausted.');
  if (res.status === 413) return new Error('Snap Shoot Share says the file is too large.');
  const detail = payload?.error || payload?.detail;
  return new Error(
    `Snap Shoot Share ${what} failed (${res.status}${detail ? `: ${String(detail).slice(0, 120)}` : ''}).`
  );
}

async function readJson(res: Response): Promise<SssPayload> {
  try {
    return (await res.json()) as SssPayload;
  } catch {
    return null;
  }
}

async function uploadFile(args: {
  base: string;
  token: string;
  file: Blob;
  ext: string;
  contentType: string;
  fetchImpl: FetchImpl;
}): Promise<NonNullable<SssPayload>> {
  const { base, token, file, ext, contentType, fetchImpl } = args;
  const auth = { Authorization: `Bearer ${token}` };

  if (file.size <= RAW_UPLOAD_MAX_BYTES) {
    const res = await fetchImpl(`${base}/upload?ext=${ext}`, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': contentType },
      body: file,
    });
    const payload = await readJson(res);
    if (!res.ok || !payload?.key) throw uploadError(res, payload, 'upload');
    return payload;
  }

  const createRes = await fetchImpl(`${base}/upload/multipart/create?ext=${ext}`, {
    method: 'POST',
    headers: { ...auth, 'Content-Type': contentType, 'X-Total-Bytes': String(file.size) },
  });
  const created = await readJson(createRes);
  if (!createRes.ok || !created?.key || !created.uploadId) {
    throw uploadError(createRes, created, 'upload start');
  }

  const { key, uploadId } = created;
  const target = `key=${encodeURIComponent(key)}&uploadId=${encodeURIComponent(uploadId)}`;
  try {
    const parts: { partNumber: number; etag: string }[] = [];
    for (let offset = 0, n = 1; offset < file.size; offset += PART_BYTES, n++) {
      const res = await fetchImpl(`${base}/upload/multipart/part?${target}&partNumber=${n}`, {
        method: 'PUT',
        headers: auth,
        body: file.slice(offset, Math.min(offset + PART_BYTES, file.size)),
      });
      const part = await readJson(res);
      if (!res.ok || !part?.etag) throw uploadError(res, part, 'upload part');
      parts.push({ partNumber: part.partNumber || n, etag: part.etag });
    }
    const doneRes = await fetchImpl(`${base}/upload/multipart/complete`, {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ key, uploadId, parts }),
    });
    const done = await readJson(doneRes);
    if (!doneRes.ok || !done?.key) throw uploadError(doneRes, done, 'upload finish');
    return done;
  } catch (error) {
    try {
      await fetchImpl(`${base}/upload/multipart?${target}`, { method: 'DELETE', headers: auth });
    } catch {
      // Best effort: the original error is the one worth reporting.
    }
    throw error;
  }
}

export function createSnapShootShareUploadHandler(
  options: SnapShootShareUploadOptions,
  deps: { fetch?: FetchImpl } = {}
): DevNotesUploadHandler {
  const token = String(options.token || '').trim();
  const base = String(options.baseUrl || '').trim().replace(/\/+$/, '') || DEFAULT_BASE_URL;
  // Called through a wrapper because Workers reject a detached native fetch.
  const fetchImpl: FetchImpl = deps.fetch ?? ((input, init) => globalThis.fetch(input, init));

  const upload: DevNotesUploadHandler = async ({ request }): Promise<SnapShootShareAttachment> => {
    if (!token) {
      throw new Error('Recording uploads are not configured (SSS_UPLOAD_TOKEN missing).');
    }
    // Refuse an oversized body before buffering it. The allowance covers the
    // multipart wrapper around the file.
    if (Number(request.headers?.get('content-length')) > MAX_RECORDING_BYTES + MEGABYTE) {
      throw recordingTooLarge();
    }

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      throw new Error('Invalid upload.');
    }
    const file = form.get('file') as File | null;
    const { kind, ext, contentType } = validateFile(file);
    const blob = file as File;

    const result = await uploadFile({ base, token, file: blob, ext, contentType, fetchImpl });
    const key = result.key && !result.key.includes('..') ? result.key : undefined;
    const common = {
      name: (blob.name && String(blob.name).slice(0, 120)) || `proof.${ext}`,
      type: kind,
      mime_type: contentType,
      size_bytes: blob.size,
      storage_provider: 'sss' as const,
    };
    if (kind === 'recording' && key) {
      // Stable share and player addresses (key = u/<clientId>/<id>.<ext>).
      return { ...common, url: `${base}/watch/${key}`, embedUrl: `${base}/e/${key}`, key };
    }
    // Screenshots: the service only returns a signed link, which expires.
    if (!result.url) throw new Error('Snap Shoot Share returned no URL.');
    return { ...common, url: result.url, key };
  };
  upload.storage = { provider: 'snap-shoot-share', configured: Boolean(token) };
  return upload;
}
