import { E as DevNotesServerOptions } from '../types--gG7lFCC.js';
import { D as DevNotesProxyBackend } from '../router-B1hIxOtZ.js';
export { F as ForgeProofUploadOptions, S as SnapShootShareAttachment, a as SnapShootShareUploadOptions, c as createForgeProofUploadHandler, b as createSnapShootShareUploadHandler } from '../proofUpload-BfoeBwMj.js';
import '../types-xmyDP0u-.js';

declare function createExpressDevNotesHandler(options: DevNotesServerOptions): (req: any, res: any, next?: (error?: unknown) => void) => Promise<void>;
declare function createExpressDevNotesProxy(backendOrOptions: DevNotesProxyBackend | DevNotesServerOptions): (req: any, res: any, next?: (error?: unknown) => void) => Promise<void>;

export { createExpressDevNotesHandler, createExpressDevNotesProxy };
