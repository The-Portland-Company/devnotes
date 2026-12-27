import { E as DevNotesServerOptions } from '../types--gG7lFCC.mjs';
import { D as DevNotesProxyBackend } from '../router-BfrLJFSB.mjs';
export { F as ForgeProofUploadOptions, S as SnapShootShareAttachment, a as SnapShootShareUploadOptions, c as createForgeProofUploadHandler, b as createSnapShootShareUploadHandler } from '../proofUpload-C97JIvfS.mjs';
import '../types-BvfXtHzQ.mjs';

declare function createNextDevNotesHandler(options: DevNotesServerOptions): (request: Request) => Promise<Response>;
declare function createNextDevNotesProxy(backendOrOptions: DevNotesProxyBackend | DevNotesServerOptions): (request: Request, context?: {
    params?: {
        slug?: string[];
    };
}) => Promise<Response>;

export { createNextDevNotesHandler, createNextDevNotesProxy };
