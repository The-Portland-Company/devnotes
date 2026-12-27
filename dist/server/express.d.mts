import { E as DevNotesServerOptions } from '../types--gG7lFCC.mjs';
import { D as DevNotesProxyBackend } from '../router-BfrLJFSB.mjs';
export { F as ForgeProofUploadOptions, S as SnapShootShareAttachment, a as SnapShootShareUploadOptions, c as createForgeProofUploadHandler, b as createSnapShootShareUploadHandler } from '../proofUpload-C97JIvfS.mjs';
import '../types-BvfXtHzQ.mjs';

declare function createExpressDevNotesHandler(options: DevNotesServerOptions): (req: any, res: any, next?: (error?: unknown) => void) => Promise<void>;
declare function createExpressDevNotesProxy(backendOrOptions: DevNotesProxyBackend | DevNotesServerOptions): (req: any, res: any, next?: (error?: unknown) => void) => Promise<void>;

export { createExpressDevNotesHandler, createExpressDevNotesProxy };
