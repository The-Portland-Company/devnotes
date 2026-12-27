import { e as DevNotesCapabilities, f as DevNotesAppLinkStatus, u as DevNotesLinkAppInput, l as Task, x as TaskType, T as TaskList, w as TaskMessage, v as TaskCreator, o as AiConversationMessage, m as TaskCaptureContext, n as AiAssistResult } from './types--gG7lFCC.mjs';
import { T as TaskCreateData } from './types-BvfXtHzQ.mjs';

type DevNotesProxyRequest = {
    method: string;
    slug: string[];
    request: Request;
    authToken: string | null;
    query: URLSearchParams;
    body: any;
};
interface DevNotesProxyBackend {
    getCapabilities(req: DevNotesProxyRequest): Promise<DevNotesCapabilities>;
    getAppLinkStatus(req: DevNotesProxyRequest): Promise<DevNotesAppLinkStatus>;
    linkApp(input: DevNotesLinkAppInput, req: DevNotesProxyRequest): Promise<DevNotesAppLinkStatus>;
    unlinkApp(req: DevNotesProxyRequest): Promise<void>;
    listReports(req: DevNotesProxyRequest): Promise<Task[]>;
    createReport(data: TaskCreateData, req: DevNotesProxyRequest): Promise<Task>;
    updateReport(id: string, data: Partial<Task>, req: DevNotesProxyRequest): Promise<Task>;
    deleteReport(id: string, req: DevNotesProxyRequest): Promise<void>;
    listReportTypes(req: DevNotesProxyRequest): Promise<TaskType[]>;
    createReportType(name: string, req: DevNotesProxyRequest): Promise<TaskType>;
    deleteReportType(id: string, req: DevNotesProxyRequest): Promise<void>;
    listTaskLists(req: DevNotesProxyRequest): Promise<TaskList[]>;
    createTaskList(name: string, req: DevNotesProxyRequest): Promise<TaskList>;
    listMessages(reportId: string, req: DevNotesProxyRequest): Promise<TaskMessage[]>;
    createMessage(reportId: string, body: string, req: DevNotesProxyRequest): Promise<TaskMessage>;
    updateMessage(id: string, body: string, req: DevNotesProxyRequest): Promise<TaskMessage>;
    deleteMessage(id: string, req: DevNotesProxyRequest): Promise<void>;
    getUnreadCounts(req: DevNotesProxyRequest): Promise<Record<string, number>>;
    markMessagesRead(messageIds: string[], req: DevNotesProxyRequest): Promise<void>;
    listCollaborators(ids: string[] | null, req: DevNotesProxyRequest): Promise<TaskCreator[]>;
    refineDescription?: (input: {
        description: string;
        conversationHistory: AiConversationMessage[];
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
    }, req: DevNotesProxyRequest) => Promise<AiAssistResult>;
}

export type { DevNotesProxyBackend as D };
