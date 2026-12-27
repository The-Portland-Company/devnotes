import type { DevNotesServerOptions } from '../types';
import { createDevNotesServerHandler } from './forge';

export function createDenoDevNotesHandler(options: DevNotesServerOptions) {
  return createDevNotesServerHandler(options);
}

export {
  createSnapShootShareUploadHandler,
  type SnapShootShareUploadOptions,
  type SnapShootShareAttachment,
} from './snapShootShare';
export {
  createForgeProofUploadHandler,
  type ForgeProofUploadOptions,
} from './proofUpload';
