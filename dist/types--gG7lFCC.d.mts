type TaskCreator = {
    id: string;
    email: string | null;
    full_name: string | null;
};
type TaskType = {
    id: string;
    name: string;
    is_default: boolean;
    created_by: string | null;
    created_at: string;
};
/**
 * Which application DevNotes is installed in. Shown in the About tab and saved
 * with every report, so a developer knows where the report came from.
 */
type DevNotesAppIdentity = {
    name: string;
    description?: string;
    /** Website address. Only http(s) addresses are kept. */
    url?: string;
    /** Source repository. Only http(s) addresses are kept. */
    repositoryUrl?: string;
    /** App store listing. Only http(s) addresses are kept. */
    appStoreUrl?: string;
};
type TaskCaptureContext = {
    captured_at: string;
    route_label: string;
    path: string;
    /** Full page address, with secret-looking values removed. Absent before 0.8.0. */
    url?: string;
    browser: {
        name: string;
        user_agent: string;
        platform: string | null;
        language: string | null;
    };
    viewport: {
        width: number;
        height: number;
        pixel_ratio: number;
    };
    /** Size of the whole screen, in CSS pixels. Absent before 0.8.0. */
    screen?: {
        width: number;
        height: number;
    };
    timezone: string | null;
    /** The host app's identity, when `config.app` is set. */
    app?: DevNotesAppIdentity;
};
/**
 * A stored proof file (screenshot / screen recording) pinned to a note. The
 * DevNotes overlay captures the media, uploads it via the adapter's
 * `uploadAttachment`, and carries the returned refs on the created note. Only
 * `name` and `url` are required — the host storage backend fills the rest.
 */
type DevNotesAttachment = {
    name: string;
    url: string;
    type?: string | null;
    mime_type?: string | null;
    size_bytes?: number | null;
    storage_provider?: string | null;
};
type Task = {
    id: string;
    task_list_id: string;
    page_url: string;
    x_position: number;
    y_position: number;
    target_selector?: string | null;
    target_relative_x?: number | null;
    target_relative_y?: number | null;
    types: string[];
    severity: 'Critical' | 'High' | 'Medium' | 'Low';
    title: string;
    description: string | null;
    devnotes_meta?: string | null;
    devnotesMeta?: string | null;
    expected_behavior?: string | null;
    actual_behavior?: string | null;
    capture_context?: TaskCaptureContext | null;
    attachments?: DevNotesAttachment[] | null;
    response: string | null;
    status: 'Open' | 'In Progress' | 'Needs Review' | 'Resolved' | 'Closed';
    created_by: string;
    creator?: TaskCreator;
    assigned_to: string | null;
    resolved_at: string | null;
    resolved_by: string | null;
    approved: boolean;
    ai_ready: boolean;
    ai_description: string | null;
    created_at: string;
    updated_at: string;
};
type TaskMessage = {
    id: string;
    task_id: string;
    bug_report_id?: string;
    author_id: string;
    body: string;
    created_at: string;
    updated_at: string;
    author?: TaskCreator;
};
type TaskList = {
    id: string;
    name: string;
    share_slug: string;
    is_default: boolean;
    created_by: string | null;
    created_at: string;
    updated_at: string;
};
type DevNotesUser = {
    id: string;
    email: string;
    fullName?: string;
};
type NotifyEvent = {
    type: 'bug_closed' | 'new_comment';
    recipientEmail: string;
    subject: string;
    textBody: string;
    htmlBody: string;
};
type AiConversationMessage = {
    role: 'user' | 'assistant';
    content: string;
};
type AiAssistResult = {
    type: 'question';
    message: string;
} | {
    type: 'finalized';
    description: string;
} | {
    type: 'error';
    message: string;
};
type AiProviderOption = {
    id: string;
    label: string;
};
type AiProvider = {
    options?: AiProviderOption[];
    defaultOptionId?: string;
    refineDescription(params: {
        description: string;
        conversationHistory: AiConversationMessage[];
        providerId?: string;
        context: {
            title?: string;
            page_url?: string;
            route_label?: string;
            severity?: string;
            types?: string[];
            target_selector?: string;
            expected_behavior?: string;
            actual_behavior?: string;
            capture_context?: TaskCaptureContext;
        };
    }): Promise<AiAssistResult>;
};
type DevNotesRole = 'admin' | 'contributor' | 'reporter' | 'none';
type DevNotesConfig = {
    /** The application DevNotes is installed in (name, website, repository). */
    app?: DevNotesAppIdentity;
    /** Storage key prefix for localStorage (default: 'devnotes') */
    storagePrefix?: string;
    /** Optional callback for notifications (email, slack, etc.) */
    onNotify?: (event: NotifyEvent) => void;
    /** Optional callback to get the current page path (default: window.location.pathname) */
    getPagePath?: () => string;
    /** Optional AI provider for description refinement */
    aiProvider?: AiProvider;
    /** Disable AI description refinement entirely */
    disableAi?: boolean;
    /** Require AI refinement before submitting a new report */
    requireAi?: boolean;
    /** Email addresses of super users who have admin-level access to DevNotes */
    superUsers?: string[];
    /** Role of the current user for access control */
    role?: DevNotesRole;
    /**
     * Persist a recorded User Story (Test Case) to the host's backend / the
     * Specs API. The host owns transport + auth (e.g. forwarding to
     * specs.politogyvrm.com with a server-side bearer token). When omitted, the
     * "Record User Story" affordance is hidden.
     */
    onCreateUserStory?: (draft: UserStoryDraft) => Promise<UserStoryCreateResult>;
    /**
     * Optional: load existing User Stories (with positioned steps) so their step
     * dots can be rendered across sessions/users. When omitted, DevNotes falls
     * back to locally-persisted stories recorded on this device.
     */
    fetchUserStories?: () => Promise<UserStoryWithSteps[]>;
};
type BugReportCreator = TaskCreator;
type BugReportType = TaskType;
type BugCaptureContext = TaskCaptureContext;
type BugReport = Task;
type BugReportMessage = TaskMessage;
/** Canonical name of the DevNotes type that switches the menu into recording. */
declare const USER_STORY_TYPE_NAME = "User Stories (Test Cases)";
/** A single recorded/edited step that is sent to the Specs API on save. */
type UserStoryStepInput = {
    body: string;
    app_mode?: string | null;
    url?: string | null;
    hitl?: boolean;
    page_url?: string | null;
    x_position?: number | null;
    y_position?: number | null;
    target_selector?: string | null;
};
/** The payload handed to the host app's onCreateUserStory callback on save. */
type UserStoryDraft = {
    title: string;
    description_md?: string | null;
    test_url?: string | null;
    steps: UserStoryStepInput[];
};
/** Result the host returns after persisting a story to the Specs API. */
type UserStoryCreateResult = {
    slug?: string | null;
    error?: string | null;
};
/** A persisted step as read back for rendering dots on the page. */
type UserStoryStepDot = {
    id: string;
    storySlug: string;
    storyTitle: string;
    /** 1-based ordinal within the story. */
    index: number;
    body: string;
    page_url: string | null;
    x_position: number | null;
    y_position: number | null;
    target_selector: string | null;
};
/** A story with the subset of step fields DevNotes needs to draw dots. */
type UserStoryWithSteps = {
    slug: string;
    title: string;
    test_url?: string | null;
    steps: Array<{
        id?: string;
        body: string;
        page_url?: string | null;
        x_position?: number | null;
        y_position?: number | null;
        target_selector?: string | null;
    }>;
};

/** Where screenshots and recordings are stored. Never carries a credential. */
type DevNotesAttachmentStorage = {
    /** `custom` is a host-supplied handler; null means there is no handler. */
    provider: 'snap-shoot-share' | 'focus-forge' | 'custom' | null;
    /** False when there is no handler, or its server credential is missing. */
    configured: boolean;
};
type DevNotesCapabilities = {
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
type ForgeError = {
    path: string;
    status: number | null;
    code: string;
    message: string;
};
/** Top-level connectivity status the backend attaches to every response. */
type ForgeStatus = {
    connected: boolean;
    error: null | ForgeError;
};
type DevNotesAppLinkStatus = {
    linked: boolean;
    projectName: string | null;
    /** @deprecated Never sent: no part of the Forge credential leaves the server. */
    tokenLast4?: string | null;
    linkedAt: string | null;
    projectMatched?: boolean;
    availableProjects?: DevNotesProjectSummary[];
    projectDiscovery?: DevNotesProjectDiscovery | null;
};
type DevNotesLinkAppInput = {
    pat: string;
    projectName?: string;
};
type DevNotesProjectSummary = {
    id: string;
    name: string;
    organizationId?: string;
};
type DevNotesProjectDiscovery = {
    path: string | null;
    baseUrl: string;
    projectId?: string | null;
    organizationId?: string | null;
};
type DevNotesServerUser = {
    id: string;
    email?: string | null;
    fullName?: string | null;
    role?: string | null;
};
type DevNotesResolvedUser = {
    id: string;
    email?: string | null;
    fullName?: string | null;
};
type DevNotesForgeOptions = {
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
type DevNotesCorsHeaders = HeadersInit | ((request: Request) => HeadersInit | Promise<HeadersInit>);
type DevNotesTaskCreatedEmailOptions = {
    enabled?: boolean;
    apiKey: string;
    fromEmail?: string | null;
    fromName?: string | null;
    projectOwnerEmails?: string[] | null;
    replyTo?: string[] | null;
};
type DevNotesServerNotifications = {
    taskCreatedEmail?: DevNotesTaskCreatedEmailOptions | null;
};
/** Context passed to a proof-media upload handler. */
type DevNotesUploadContext = {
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
type DevNotesUploadHandler = {
    (ctx: DevNotesUploadContext): Promise<DevNotesAttachment>;
    /**
     * Optional description of the storage behind the handler. Handlers shipped by
     * this package set it; a plain function is reported as `custom` + configured.
     */
    storage?: DevNotesAttachmentStorage;
};
type DevNotesServerOptions = {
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
type DevNotesClientOptions = {
    basePath?: string;
    getAuthToken: () => Promise<string> | string;
    fetch?: typeof globalThis.fetch;
};

export { type AiProvider as A, type BugReport as B, type UserStoryWithSteps as C, type DevNotesUser as D, type DevNotesServerOptions as E, type ForgeStatus as F, type DevNotesUploadHandler as G, type NotifyEvent as N, type TaskList as T, type UserStoryDraft as U, type UserStoryCreateResult as a, type UserStoryStepDot as b, type BugReportType as c, type BugReportCreator as d, type DevNotesCapabilities as e, type DevNotesAppLinkStatus as f, type DevNotesRole as g, type ForgeError as h, type DevNotesAppIdentity as i, type DevNotesConfig as j, type DevNotesClientOptions as k, type Task as l, type TaskCaptureContext as m, type AiAssistResult as n, type AiConversationMessage as o, type AiProviderOption as p, type BugCaptureContext as q, type BugReportMessage as r, type DevNotesAttachment as s, type DevNotesAttachmentStorage as t, type DevNotesLinkAppInput as u, type TaskCreator as v, type TaskMessage as w, type TaskType as x, USER_STORY_TYPE_NAME as y, type UserStoryStepInput as z };
