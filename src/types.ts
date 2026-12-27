export type {
  Task,
  TaskType,
  TaskCreator,
  TaskMessage,
  TaskList,
  TaskCaptureContext,
  DevNotesAttachment,
  DevNotesAppIdentity,
  DevNotesUser,
  DevNotesConfig,
  DevNotesRole,
  NotifyEvent,
  AiProvider,
  AiProviderOption,
  AiConversationMessage,
  AiAssistResult,
  BugReport,
  BugReportType,
  BugReportCreator,
  BugReportMessage,
  BugCaptureContext,
  UserStoryStepInput,
  UserStoryDraft,
  UserStoryCreateResult,
  UserStoryStepDot,
  UserStoryWithSteps,
} from './internal/core-types';
export { USER_STORY_TYPE_NAME } from './internal/core-types';
import type { DevNotesAttachment } from './internal/core-types';

/** Where screenshots and recordings are stored. Never carries a credential. */
export type DevNotesAttachmentStorage = {
  /** `custom` is a host-supplied handler; null means there is no handler. */
  provider: 'snap-shoot-share' | 'focus-forge' | 'custom' | null;
  /** False when there is no handler, or its server credential is missing. */
  configured: boolean;
};

export type DevNotesCapabilities = {
  ai: boolean;
  appLink: boolean;
  /**
   * `server` when Forge credentials come from server configuration, so the app
   * link cannot be changed from the browser. Absent for backends that implement
   * the app-link write routes themselves.
   */
  appLinkManagedBy?: 'server';
  /** True when the server proxy has a working proof-media upload handler. */
  attachments?: boolean;
  /** Describes the attachment storage, so Settings can show its status. */
  attachmentStorage?: DevNotesAttachmentStorage;
};

/** Structured Forge connection error surfaced by every `/api/devnotes/*` response. */
export type ForgeError = {
  path: string;
  status: number | null;
  code: string;
  message: string;
};

/** Top-level connectivity status the backend attaches to every response. */
export type ForgeStatus = {
  connected: boolean;
  error: null | ForgeError;
};

export type DevNotesAppLinkStatus = {
  linked: boolean;
  projectName: string | null;
  /** @deprecated Never sent: no part of the Forge credential leaves the server. */
  tokenLast4?: string | null;
  linkedAt: string | null;
  projectMatched?: boolean;
  availableProjects?: DevNotesProjectSummary[];
  projectDiscovery?: DevNotesProjectDiscovery | null;
};

export type DevNotesLinkAppInput = {
  pat: string;
  projectName?: string;
};

export type DevNotesProjectSummary = {
  id: string;
  name: string;
  organizationId?: string;
};

export type DevNotesProjectDiscovery = {
  path: string | null;
  baseUrl: string;
  projectId?: string | null;
  organizationId?: string | null;
};

export type DevNotesServerUser = {
  id: string;
  email?: string | null;
  fullName?: string | null;
  role?: string | null;
};

export type DevNotesResolvedUser = {
  id: string;
  email?: string | null;
  fullName?: string | null;
};

export type DevNotesForgeOptions = {
  baseUrl: string;
  pat: string;
  /**
   * The Forge project to file into. Either a fixed name, or a resolver called
   * per request — so one shared backend (e.g. the Contacts API that every
   * feature app proxies through) can route each app to its OWN project by
   * reading a request header (e.g. `x-politogy-app`). Returning null/undefined
   * falls back to project discovery.
   */
  projectName?: string | null | ((request: Request) => string | null | undefined);
  /**
   * Upstream Forge request timeout in ms (default 25000). A guardrail, not a
   * fix: Cloudflare gives an origin 100s before it returns 524, and a single
   * DevNotes call can make several Forge round-trips. Failing one slow
   * round-trip fast keeps the lane inside that budget and surfaces a real 504
   * instead of a dead connection.
   */
  timeoutMs?: number;
};

export type DevNotesCorsHeaders =
  | HeadersInit
  | ((request: Request) => HeadersInit | Promise<HeadersInit>);

export type DevNotesTaskCreatedEmailOptions = {
  enabled?: boolean;
  apiKey: string;
  fromEmail?: string | null;
  fromName?: string | null;
  projectOwnerEmails?: string[] | null;
  replyTo?: string[] | null;
};

export type DevNotesServerNotifications = {
  taskCreatedEmail?: DevNotesTaskCreatedEmailOptions | null;
};

/** Context passed to a proof-media upload handler. */
export type DevNotesUploadContext = {
  user: DevNotesServerUser;
  request: Request;
};

/**
 * Host-provided proof-media upload handler. Receives the raw multipart request
 * (a `file` field, plus optional `pageUrl` / `taskId`) and stores it however
 * the host wants — e.g. forwarding to Focus Forge's /api/proof/upload, which
 * routes to the organization's own storage account. Returning a
 * DevNotesAttachment enables the capture UI (advertised via the `attachments`
 * capability); omitting it leaves proof capture off.
 */
export type DevNotesUploadHandler = {
  (ctx: DevNotesUploadContext): Promise<DevNotesAttachment>;
  /**
   * Optional description of the storage behind the handler. Handlers shipped by
   * this package set it; a plain function is reported as `custom` + configured.
   */
  storage?: DevNotesAttachmentStorage;
};

export type DevNotesServerOptions = {
  basePath?: string;
  getCurrentUser: (request: Request) => Promise<DevNotesServerUser | null> | DevNotesServerUser | null;
  forge: DevNotesForgeOptions;
  resolveUsers?: (ids: string[]) => Promise<DevNotesResolvedUser[]> | DevNotesResolvedUser[];
  fetch?: typeof globalThis.fetch;
  corsHeaders?: DevNotesCorsHeaders;
  notifications?: DevNotesServerNotifications;
  /** Enables proof-media capture + upload (see DevNotesUploadHandler). */
  uploadAttachment?: DevNotesUploadHandler;
};

export type DevNotesClientOptions = {
  basePath?: string;
  getAuthToken: () => Promise<string> | string;
  fetch?: typeof globalThis.fetch;
};
