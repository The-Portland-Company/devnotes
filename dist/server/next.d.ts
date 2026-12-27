import { E as DevNotesServerOptions } from '../types--gG7lFCC.js';
import { D as DevNotesProxyBackend } from '../router-B1hIxOtZ.js';
export { F as ForgeProofUploadOptions, S as SnapShootShareAttachment, a as SnapShootShareUploadOptions, c as createForgeProofUploadHandler, b as createSnapShootShareUploadHandler } from '../proofUpload-BfoeBwMj.js';
import '../types-xmyDP0u-.js';

declare function createNextDevNotesHandler(options: DevNotesServerOptions): (request: Request) => Promise<Response>;
declare function createNextDevNotesProxy(backendOrOptions: DevNotesProxyBackend | DevNotesServerOptions): (request: Request, context?: {
    params?: {
        slug?: string[];
    };
}) => Promise<Response>;

export { createNextDevNotesHandler, createNextDevNotesProxy };
