import {
  createNextDevNotesHandler,
  createSnapShootShareUploadHandler,
} from '@the-portland-company/devnotes/next';

const handler = createNextDevNotesHandler({
  forge: {
    baseUrl: process.env.FOCUS_FORGE_BASE_URL || 'https://focusforge.theportlandcompany.com',
    pat: process.env.FOCUS_FORGE_PAT || '',
    projectName: process.env.FOCUS_FORGE_PROJECT_NAME || null,
  },
  // Stores screenshots and recordings. Without a token they are turned off.
  uploadAttachment: createSnapShootShareUploadHandler({
    token: process.env.SSS_UPLOAD_TOKEN,
    baseUrl: process.env.SSS_BASE_URL,
  }),
  async getCurrentUser(request) {
    // TODO: check the session or bearer token on `request`, and return
    // { id, email, fullName } only for people who may report. Returning null
    // answers 401, so this endpoint is closed until you finish it.
    return null;
  },
});

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const DELETE = handler;
export const PUT = handler;
export const OPTIONS = handler;
