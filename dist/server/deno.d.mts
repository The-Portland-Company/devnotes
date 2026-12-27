import { E as DevNotesServerOptions } from '../types--gG7lFCC.mjs';
export { F as ForgeProofUploadOptions, S as SnapShootShareAttachment, a as SnapShootShareUploadOptions, c as createForgeProofUploadHandler, b as createSnapShootShareUploadHandler } from '../proofUpload-C97JIvfS.mjs';

declare function createDenoDevNotesHandler(options: DevNotesServerOptions): (request: Request) => Promise<Response>;

export { createDenoDevNotesHandler };
