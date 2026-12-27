import { s as DevNotesAttachment, G as DevNotesUploadHandler } from './types--gG7lFCC.mjs';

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
type SnapShootShareUploadOptions = {
    token: string | null | undefined;
    /** Defaults to the managed Snap Shoot Share service. */
    baseUrl?: string | null;
};
type SnapShootShareAttachment = DevNotesAttachment & {
    storage_provider: 'sss';
    /** Player-only address, for recordings. */
    embedUrl?: string;
    key?: string;
};
type FetchImpl = (input: string, init?: RequestInit) => Promise<Response>;
declare function createSnapShootShareUploadHandler(options: SnapShootShareUploadOptions, deps?: {
    fetch?: FetchImpl;
}): DevNotesUploadHandler;

/**
 * Turnkey proof-upload handler that forwards a captured file to Focus Forge's
 * /api/proof/upload, authenticated with a Forge organization API key. Forge
 * resolves the organization from the key and stores the file in that org's own
 * storage account (falling back to Forge's default bucket). Wire it into
 * DevNotesServerOptions.uploadAttachment:
 *
 *   uploadAttachment: createForgeProofUploadHandler({
 *     forgeBaseUrl: process.env.FOCUS_FORGE_BASE_URL!,
 *     orgApiKey: process.env.FOCUS_FORGE_ORG_API_KEY!, // write scope
 *   })
 */
interface ForgeProofUploadOptions {
    /** e.g. https://focusforge.theportlandcompany.com */
    forgeBaseUrl: string;
    /** Forge organization API key with write scope. */
    orgApiKey: string;
    /** Defaults to /api/proof/upload. */
    path?: string;
    fetch?: typeof globalThis.fetch;
}
declare function createForgeProofUploadHandler(options: ForgeProofUploadOptions): DevNotesUploadHandler;

export { type ForgeProofUploadOptions as F, type SnapShootShareAttachment as S, type SnapShootShareUploadOptions as a, createSnapShootShareUploadHandler as b, createForgeProofUploadHandler as c };
