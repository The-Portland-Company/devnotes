import { useState, useEffect, useRef, useMemo } from 'react';
import {
  FiX,
  FiTrash2,
  FiSave,
  FiSearch,
  FiExternalLink,
  FiLink2,
  FiCopy,
  FiAlertCircle,
  FiLoader,
  FiEye,
  FiCheckCircle,
  FiArchive,
  FiCheck,
  FiClock,
  FiCamera,
  FiVideo,
  FiSquare,
} from 'react-icons/fi';
import { useDevNotes } from './DevNotesProvider';
import type { DevNotesAttachment } from './types';
import {
  captureScreenshot,
  startRecording,
  isProofCaptureSupported,
  isRecordingSupported,
  type ProofRecorder,
} from './internal/proofCapture';
import DevNotesDiscussion from './DevNotesDiscussion';
import AiDescriptionChat from './AiDescriptionChat';
import { normalizePageUrl } from './utils/bugAnchors';
import {
  buildCaptureContext,
  deriveRouteLabelFromUrl,
} from './internal/captureContext';
import { buildAiFixPayload, formatAiFixPayloadForCopy } from './internal/aiPayload';
import { DEVNOTES_VERSION } from './version';
import {
  getInitialNarrativeTab,
  getInitialTaskStatus,
  shouldRequireExplicitStatusSelection,
} from './internal/formState';
import type { BugReport, BugReportType } from './types';
import { USER_STORY_TYPE_NAME } from './internal/core-types';
import DevNotesStoryStepsBuilder, { type StoryBuilderStep } from './DevNotesStoryStepsBuilder';

type DevNotesFormProps = {
  pageUrl: string;
  xPosition?: number;
  yPosition?: number;
  targetSelector?: string | null;
  targetRelativeX?: number | null;
  targetRelativeY?: number | null;
  existingReport?: BugReport | null;
  onSave: (report: BugReport) => void;
  onCancel: () => void;
  onDelete?: () => void;
  onArchive?: () => void;
};

type SearchableOption = {
  id: string;
  label: string;
};

type SearchableSingleSelectProps = {
  label: string;
  options: SearchableOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  placeholder: string;
  isSuperscript?: boolean;
  wrapperClassName?: string;
  minInputWidthClassName?: string;
};

type NarrativeTab = 'description' | 'issue-details';

const COMPACT_BEHAVIOR_HEIGHT = 56;
const EXPANDED_BEHAVIOR_MIN_HEIGHT = 92;
const FIELD_SURFACE_CLASS =
  'rounded-2xl border border-slate-200 bg-white/95 shadow-sm shadow-slate-900/5 transition-colors focus-within:border-slate-400 focus-within:ring-1 focus-within:ring-slate-200';
const CONTROL_INPUT_CLASS =
  'w-full border-0 bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none';
const CONTROL_TEXTAREA_CLASS =
  'w-full resize-y border-0 bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition-[height] duration-200';
const SECTION_CARD_CLASS =
  'rounded-2xl border border-slate-200 bg-slate-50/80 p-4 shadow-sm shadow-slate-900/5';
const ACTION_ICON_BUTTON_CLASS =
  'inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm shadow-slate-900/5 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50';

const floatingLabelClass = (isSuperscript: boolean) =>
  isSuperscript
    ? 'absolute -top-3.5 left-3 z-[2] rounded-full border border-slate-200 bg-white px-1.5 py-0 text-[9px] leading-tight font-semibold uppercase tracking-[0.14em] text-slate-500 pointer-events-none'
    : 'mb-2 block text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500';

function SearchableSingleSelect({
  label,
  options,
  value,
  onChange,
  placeholder,
  isSuperscript = false,
  wrapperClassName = '',
  minInputWidthClassName = 'min-w-[120px]',
}: SearchableSingleSelectProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  const selectedOption = useMemo(
    () => options.find((option) => option.id === value) || null,
    [options, value]
  );

  const filteredOptions = useMemo(() => {
    const normalized = searchTerm.trim().toLowerCase();
    return options.filter((option) => option.label.toLowerCase().includes(normalized));
  }, [options, searchTerm]);

  const handleSelect = (optionId: string) => {
    onChange(optionId);
    setSearchTerm('');
    setShowDropdown(false);
  };

  return (
    <div className={`${isSuperscript ? 'relative' : ''} ${wrapperClassName}`.trim()}>
      <label
        className={
          isSuperscript
            ? floatingLabelClass(true)
            : floatingLabelClass(false)
        }
      >
        {label}
      </label>
      <div className="relative">
        <div className={`${FIELD_SURFACE_CLASS} flex flex-wrap items-center gap-1.5 px-3 py-2`}>
          <FiSearch size={14} className="shrink-0 text-slate-400" />
          {selectedOption && (
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
              {selectedOption.label}
              <button
                type="button"
                className="ml-0.5 text-slate-400 transition hover:text-slate-700"
                onClick={() => {
                  onChange(null);
                  setSearchTerm('');
                  setShowDropdown(false);
                }}
              >
                &times;
              </button>
            </span>
          )}
          <input
            type="text"
            className={`flex-1 ${minInputWidthClassName} dn-flat-input !border-0 !bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400`}
            placeholder={selectedOption ? 'Type to refine' : placeholder}
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowDropdown(true);
            }}
            onFocus={() => setShowDropdown(true)}
            onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                if (filteredOptions.length > 0) {
                  handleSelect(filteredOptions[0].id);
                }
              }
            }}
          />
        </div>
        {showDropdown && (
          <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-20 max-h-[240px] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option) => (
                <div
                  key={option.id}
                  className={`flex items-center justify-between px-3 py-2.5 cursor-pointer transition hover:bg-slate-50 ${
                    option.id === value ? 'bg-slate-50' : ''
                  }`}
                  onMouseDown={() => handleSelect(option.id)}
                >
                  <span className="text-sm text-slate-700">{option.label}</span>
                  {option.id === value && <FiCheck size={14} className="text-slate-500" />}
                </div>
              ))
            ) : (
              <div className="px-3 py-2.5">
                <span className="text-sm text-slate-500">No matches</span>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DevNotesForm({
  pageUrl,
  xPosition = 0,
  yPosition = 0,
  targetSelector = null,
  targetRelativeX = null,
  targetRelativeY = null,
  existingReport,
  onSave,
  onCancel,
  onDelete,
  onArchive,
}: DevNotesFormProps) {
  const {
    taskTypes,
    createTask,
    updateTask,
    addTaskType,
    deleteTaskType,
    taskLists,
    createTaskList,
    loading,
    userProfiles,
    collaborators,
    user,
    aiProvider,
    error: bugReportingError,
    role,
    appLinkStatus,
    canRecordUserStory,
    isRecordingStory,
    recordedSteps,
    startUserStoryRecording,
    stopUserStoryRecording,
    createUserStory,
    adapter,
    capabilities,
    app,
  } = useDevNotes();

  const isAdmin = role === 'admin' || role === 'contributor';

  const getFirstName = (value?: string | null) => {
    if (!value) return '\u2014';
    const trimmed = value.trim();
    if (!trimmed) return '\u2014';
    if (trimmed.includes('@')) {
      const localPart = trimmed.split('@')[0];
      return localPart || '\u2014';
    }
    const firstToken = trimmed.split(/\s+/)[0];
    return firstToken || '\u2014';
  };

  const availableCollaborators = useMemo(() => {
    const map = new Map<string, { id: string; label: string }>();
    collaborators.forEach((c) => {
      if (c.id) {
        map.set(c.id, {
          id: c.id,
          label: getFirstName(c.full_name || c.email),
        });
      }
    });
    Object.entries(userProfiles).forEach(([id, profile]) => {
      if (!map.has(id)) {
        map.set(id, {
          id,
          label: getFirstName(profile.full_name || profile.email),
        });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [collaborators, userProfiles]);

  const [selectedTypes, setSelectedTypes] = useState<string[]>(existingReport?.types || []);

  useEffect(() => {
    if (existingReport || selectedTypes.length > 0) return;
    if (taskTypes.length === 0) return;
    // Prefer a "bug" type when one exists, otherwise fall back to the first
    // available type. A new report's create guard requires a type, so an empty
    // default (when no type happens to be named "bug") made Save silently no-op.
    const bugType = taskTypes.find((t) => t.name.toLowerCase() === 'bug');
    setSelectedTypes([(bugType || taskTypes[0]).id]);
  }, [taskTypes, existingReport, selectedTypes.length]);

  // ----- Guided User Story (Test Case) builder -----
  // When the single selected type is the canonical User Stories type, the form
  // swaps its description field for an ordered, multi-step builder.
  const selectedTypeName =
    selectedTypes.length === 1
      ? taskTypes.find((t) => t.id === selectedTypes[0])?.name ?? ''
      : '';
  const isUserStorySelected =
    selectedTypeName.trim().toLowerCase() === USER_STORY_TYPE_NAME.toLowerCase();
  // Only new reports route through the user-story persistence path; editing an
  // existing report keeps the normal update flow.
  const useStoryBuilder = isUserStorySelected && !existingReport;

  const [storySteps, setStorySteps] = useState<StoryBuilderStep[]>([]);
  const importedRecordedIdsRef = useRef<Set<string>>(new Set());

  // Append recorder-captured steps into the builder list so manual + recorded
  // steps coexist. Reuses the recorder's RecordedStep shape (id/body/selector/x/y).
  useEffect(() => {
    if (!useStoryBuilder || recordedSteps.length === 0) return;
    const fresh = recordedSteps.filter((s) => !importedRecordedIdsRef.current.has(s.id));
    if (fresh.length === 0) return;
    fresh.forEach((s) => importedRecordedIdsRef.current.add(s.id));
    setStorySteps((prev) => [
      ...prev,
      ...fresh.map((s) => ({
        id: `rec-${s.id}`,
        body: s.body,
        page_url: s.page_url || null,
        x_position: s.x,
        y_position: s.y,
        target_selector: s.selector,
      })),
    ]);
  }, [recordedSteps, useStoryBuilder]);

  const [severity, setSeverity] = useState<'Critical' | 'High' | 'Medium' | 'Low'>(
    existingReport?.severity || 'Medium'
  );
  const [title, setTitle] = useState(existingReport?.title || '');
  const [description, setDescription] = useState(existingReport?.description || '');
  const [expectedBehavior, setExpectedBehavior] = useState(
    existingReport?.expected_behavior || ''
  );
  const [actualBehavior, setActualBehavior] = useState(existingReport?.actual_behavior || '');
  const [status, setStatus] = useState<BugReport['status'] | null>(
    getInitialTaskStatus(existingReport?.status)
  );
  useEffect(() => {
    setStatus(getInitialTaskStatus(existingReport?.status));
  }, [existingReport?.id, existingReport?.status]);
  const [assignedTo, setAssignedTo] = useState<string | null>(existingReport?.assigned_to || null);
  const [resolvedBy, setResolvedBy] = useState<string | null>(existingReport?.resolved_by || null);
  const [aiReady, setAiReady] = useState(existingReport?.ai_ready || false);
  const [aiDescription, setAiDescription] = useState<string | null>(
    existingReport?.ai_description || null
  );
  const [reportPageUrl, setReportPageUrl] = useState(() =>
    normalizePageUrl(existingReport?.page_url || pageUrl)
  );
  const defaultTaskListId = useMemo(() => {
    const defaultList = taskLists.find((list) => list.is_default);
    return defaultList?.id || taskLists[0]?.id || '';
  }, [taskLists]);
  const [taskListId, setTaskListId] = useState(existingReport?.task_list_id || defaultTaskListId);
  const [newTypeName, setNewTypeName] = useState('');
  const [showTypeDropdown, setShowTypeDropdown] = useState(false);
  const [pendingTypeName, setPendingTypeName] = useState<string | null>(null);
  const typeInputRef = useRef<HTMLInputElement>(null);
  const [showCopied, setShowCopied] = useState(false);
  const copyTimeoutRef = useRef<number | null>(null);
  const [showLinkCopied, setShowLinkCopied] = useState(false);
  const linkCopyTimeoutRef = useRef<number | null>(null);
  const [showAiPayloadCopied, setShowAiPayloadCopied] = useState(false);
  const aiPayloadCopyTimeoutRef = useRef<number | null>(null);
  const [taskListSearchTerm, setTaskListSearchTerm] = useState('');
  const [showTaskListDropdown, setShowTaskListDropdown] = useState(false);
  const [pendingTaskListName, setPendingTaskListName] = useState<string | null>(null);
  const taskListInputRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement | null>(null);
  const expectedBehaviorRef = useRef<HTMLTextAreaElement | null>(null);
  const actualBehaviorRef = useRef<HTMLTextAreaElement | null>(null);
  const [descriptionHeight, setDescriptionHeight] = useState('120px');
  const [expectedBehaviorHeight, setExpectedBehaviorHeight] = useState(
    `${expectedBehavior.trim() ? EXPANDED_BEHAVIOR_MIN_HEIGHT : COMPACT_BEHAVIOR_HEIGHT}px`
  );
  const [actualBehaviorHeight, setActualBehaviorHeight] = useState(
    `${actualBehavior.trim() ? EXPANDED_BEHAVIOR_MIN_HEIGHT : COMPACT_BEHAVIOR_HEIGHT}px`
  );
  const [showAiChat, setShowAiChat] = useState(false);
  // Set when AI refinement is unavailable/errors so the user can still save the
  // report as-is instead of being permanently blocked behind the AI gate.
  const [aiUnavailable, setAiUnavailable] = useState(false);
  // Surfaced to the user when a save attempt fails so it never fails silently.
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [activeNarrativeTab, setActiveNarrativeTab] = useState<NarrativeTab>(
    getInitialNarrativeTab()
  );
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [pendingDestructiveAction, setPendingDestructiveAction] = useState<'delete' | 'archive' | null>(null);

  // Proof capture (screenshots / screen recordings) — enabled only when the
  // server proxy advertises the attachments capability and the browser supports
  // screen capture.
  const [attachments, setAttachments] = useState<DevNotesAttachment[]>(
    existingReport?.attachments || [],
  );
  const [captureBusy, setCaptureBusy] = useState<'screenshot' | 'upload' | null>(
    null,
  );
  const [recorder, setRecorder] = useState<ProofRecorder | null>(null);
  const [captureError, setCaptureError] = useState<string | null>(null);
  const proofCaptureEnabled =
    !!capabilities?.attachments &&
    typeof adapter.uploadAttachment === 'function' &&
    isProofCaptureSupported();

  const uploadProof = async (blob: Blob, filename: string) => {
    if (typeof adapter.uploadAttachment !== 'function') return;
    setCaptureBusy('upload');
    setCaptureError(null);
    try {
      const stored = await adapter.uploadAttachment(blob, filename, {
        pageUrl: normalizePageUrl(reportPageUrl),
        taskId: existingReport?.id,
      });
      setAttachments((prev) => [...prev, stored]);
    } catch (err: any) {
      setCaptureError(err?.message || 'Failed to upload proof.');
    } finally {
      setCaptureBusy(null);
    }
  };

  const handleScreenshot = async () => {
    setCaptureError(null);
    setCaptureBusy('screenshot');
    try {
      const shot = await captureScreenshot();
      await uploadProof(shot.blob, shot.filename);
    } catch (err: any) {
      // A user cancelling the picker is not an error worth surfacing loudly.
      if (err?.name !== 'NotAllowedError' && err?.name !== 'AbortError') {
        setCaptureError(err?.message || 'Screenshot failed.');
      }
      setCaptureBusy(null);
    }
  };

  const handleToggleRecording = async () => {
    setCaptureError(null);
    if (recorder) {
      const rec = recorder;
      setRecorder(null);
      try {
        const result = await rec.stop();
        await uploadProof(result.blob, result.filename);
      } catch (err: any) {
        setCaptureError(err?.message || 'Recording failed.');
      }
      return;
    }
    try {
      const rec = await startRecording();
      setRecorder(rec);
    } catch (err: any) {
      if (err?.name !== 'NotAllowedError' && err?.name !== 'AbortError') {
        setCaptureError(err?.message || 'Could not start recording.');
      }
    }
  };

  const removeAttachment = (url: string) => {
    setAttachments((prev) => prev.filter((a) => a.url !== url));
  };
  const capturedContext = useMemo(
    () => existingReport?.capture_context || buildCaptureContext(reportPageUrl, app),
    [existingReport?.capture_context, reportPageUrl, app]
  );

  const isSuperscriptLabels = true;

  const severityOptions: SearchableOption[] = [
    { id: 'Critical', label: 'Critical' },
    { id: 'High', label: 'High' },
    { id: 'Medium', label: 'Medium' },
    { id: 'Low', label: 'Low' },
  ];

  const statusIcons: Record<string, { icon: typeof FiAlertCircle; colorClass: string }> = {
    Open: { icon: FiAlertCircle, colorClass: 'bg-red-100 text-red-800' },
    'In Progress': { icon: FiLoader, colorClass: 'bg-blue-100 text-blue-800' },
    'Needs Review': { icon: FiEye, colorClass: 'bg-purple-100 text-purple-800' },
    Resolved: { icon: FiCheckCircle, colorClass: 'bg-green-100 text-green-800' },
    Closed: { icon: FiArchive, colorClass: 'bg-gray-100 text-gray-800' },
  };

  const statusOptions: SearchableOption[] = [
    { id: 'Open', label: 'Open' },
    { id: 'In Progress', label: 'In Progress' },
    { id: 'Needs Review', label: 'Needs Review' },
    { id: 'Resolved', label: 'Resolved' },
    { id: 'Closed', label: 'Closed' },
  ];

  const collaboratorOptions = useMemo<SearchableOption[]>(
    () =>
      availableCollaborators.map((c) => ({
        id: c.id,
        label: c.label,
      })),
    [availableCollaborators]
  );

  const formatCreatedDate = (value: string) => {
    const createdAt = new Date(value);
    if (Number.isNaN(createdAt.getTime())) return value;

    const monthMap = [
      'Jan.', 'Feb.', 'Mar.', 'Apr.', 'May', 'Jun.',
      'Jul.', 'Aug.', 'Sep.', 'Oct.', 'Nov.', 'Dec.',
    ];
    const month = monthMap[createdAt.getMonth()];
    const day = createdAt.getDate();
    const year = createdAt.getFullYear();
    const hours24 = createdAt.getHours();
    const minutes = String(createdAt.getMinutes()).padStart(2, '0');
    const meridiem = hours24 >= 12 ? 'PM' : 'AM';
    const hours12 = hours24 % 12 || 12;
    const suffix =
      day % 10 === 1 && day % 100 !== 11
        ? 'st'
        : day % 10 === 2 && day % 100 !== 12
          ? 'nd'
          : day % 10 === 3 && day % 100 !== 13
            ? 'rd'
            : 'th';

    return `${month} ${day}${suffix}, ${year} at ${hours12}:${minutes}${meridiem}.`;
  };

  const resizeDescriptionField = () => {
    const element = descriptionRef.current;
    if (!element) return;
    element.style.height = 'auto';
    const nextHeight = Math.max(element.scrollHeight, 120);
    setDescriptionHeight(`${nextHeight}px`);
  };

  const resizeBehaviorField = (
    element: HTMLTextAreaElement | null,
    value: string,
    setHeight: (value: string) => void
  ) => {
    if (!element) return;
    if (!value.trim()) {
      const compact = `${COMPACT_BEHAVIOR_HEIGHT}px`;
      element.style.height = compact;
      setHeight(compact);
      return;
    }
    element.style.height = 'auto';
    const nextHeight = Math.max(element.scrollHeight, EXPANDED_BEHAVIOR_MIN_HEIGHT);
    setHeight(`${nextHeight}px`);
  };

  const composePageUrlWithTab = (value: string) => {
    return normalizePageUrl(value || '');
  };

  const forgeTaskUrl = useMemo(() => {
    if (!existingReport?.id) return null;

    const baseUrl = appLinkStatus?.projectDiscovery?.baseUrl?.trim();
    if (!baseUrl) return null;

    return `${baseUrl.replace(/\/+$/, '')}/tasks/${encodeURIComponent(existingReport.id)}`;
  }, [appLinkStatus?.projectDiscovery?.baseUrl, existingReport?.id]);

  useEffect(() => {
    setReportPageUrl(normalizePageUrl(existingReport?.page_url || pageUrl));
  }, [existingReport?.page_url, pageUrl]);

  useEffect(() => {
    if (!existingReport?.task_list_id && defaultTaskListId && !taskListId) {
      setTaskListId(defaultTaskListId);
    }
  }, [defaultTaskListId, existingReport?.task_list_id, taskListId]);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) window.clearTimeout(copyTimeoutRef.current);
      if (linkCopyTimeoutRef.current) window.clearTimeout(linkCopyTimeoutRef.current);
      if (aiPayloadCopyTimeoutRef.current) window.clearTimeout(aiPayloadCopyTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if ((status === 'Closed' || status === 'Resolved') && !resolvedBy && user?.id) {
      setResolvedBy(user.id);
    }
  }, [status, resolvedBy, user?.id]);

  useEffect(() => {
    resizeDescriptionField();
  }, [description]);

  useEffect(() => {
    resizeBehaviorField(expectedBehaviorRef.current, expectedBehavior, setExpectedBehaviorHeight);
  }, [expectedBehavior]);

  useEffect(() => {
    resizeBehaviorField(actualBehaviorRef.current, actualBehavior, setActualBehaviorHeight);
  }, [actualBehavior]);

  const availableTypes = taskTypes.filter((type) => !selectedTypes.includes(type.id));

  // Single-select: a report has exactly one type. Selecting REPLACES the current
  // selection. The wire shape stays a `types` array (length ≤ 1) for backend compat.
  const handleTypeSelect = (typeId: string) => {
    setSelectedTypes([typeId]);
    setShowTypeDropdown(false);
    setNewTypeName('');
  };

  const handleTypeRemove = (typeId: string) => {
    setSelectedTypes((prev) => prev.filter((id) => id !== typeId));
  };

  const createTypeFromValue = async (value: string) => {
    const trimmedValue = value.trim();
    if (!trimmedValue) return;

    const existingType = taskTypes.find(
      (type) => type.name.toLowerCase() === trimmedValue.toLowerCase()
    );

    if (existingType) {
      setSelectedTypes([existingType.id]);
      setNewTypeName('');
      setShowTypeDropdown(false);
      setPendingTypeName(null);
      return;
    }

    const newType = await addTaskType(trimmedValue);
    if (newType) {
      setSelectedTypes([newType.id]);
      setNewTypeName('');
      setShowTypeDropdown(false);
      setPendingTypeName(null);
    }
  };

  const handleTypeKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (pendingTypeName && e.shiftKey) {
        createTypeFromValue(pendingTypeName);
        return;
      }

      const trimmedValue = newTypeName.trim();
      if (!trimmedValue) return;

      const existingType = taskTypes.find(
        (type) => type.name.toLowerCase() === trimmedValue.toLowerCase()
      );
      if (existingType) {
        handleTypeSelect(existingType.id);
        return;
      }

      setPendingTypeName(trimmedValue);
    }
  };

  const isCanonicalUserStoryType = (type?: BugReportType | null) =>
    !!type && type.name.trim().toLowerCase() === USER_STORY_TYPE_NAME.toLowerCase();

  const handleDeleteType = async (typeId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const typeToDelete = taskTypes.find((t) => t.id === typeId);
    if (typeToDelete?.is_default) return;
    // The canonical "User Stories (Test Cases)" type is protected and must not be
    // deleted (matched by name, never by hardcoded id). The backend hard-blocks it
    // too; if a rejection slips through, deleteTaskType returns false and we no-op.
    if (isCanonicalUserStoryType(typeToDelete)) return;

    const success = await deleteTaskType(typeId);
    if (success) {
      setSelectedTypes((prev) => prev.filter((id) => id !== typeId));
    }
  };

  const handleCopyTaskId = async () => {
    if (!existingReport?.id) return;
    try {
      await navigator.clipboard.writeText(existingReport.id);
      setShowCopied(true);
      if (copyTimeoutRef.current) window.clearTimeout(copyTimeoutRef.current);
      copyTimeoutRef.current = window.setTimeout(() => setShowCopied(false), 1200);
    } catch (err) {
      console.error('[DevNotesForm] Failed to copy task id', err);
    }
  };

  const handleCopyLink = async () => {
    if (!existingReport?.id) return;
    try {
      const link = `${window.location.origin}/tasks/${existingReport.id}`;
      await navigator.clipboard.writeText(link);
      setShowLinkCopied(true);
      if (linkCopyTimeoutRef.current) window.clearTimeout(linkCopyTimeoutRef.current);
      linkCopyTimeoutRef.current = window.setTimeout(() => setShowLinkCopied(false), 1200);
    } catch (err) {
      console.error('[DevNotesForm] Failed to copy link', err);
    }
  };

  const handleCopyAiPayload = async () => {
    const typeNames = selectedTypes.map((typeId) => {
      const type = taskTypes.find((item) => item.id === typeId);
      return type?.name || typeId;
    });

    const normalizedPageUrl = normalizePageUrl(composePageUrlWithTab(reportPageUrl));
    const payload = buildAiFixPayload({
      source: '@the-portland-company/devnotes',
      report: {
        id: existingReport?.id || null,
        title: title.trim() || null,
        status: statusValue,
        severity,
        taskListId: taskListId || null,
        types: selectedTypes,
        typeNames,
        approved: existingReport?.approved || false,
        aiReady: aiReady,
      },
      narrative: {
        description: description.trim() || null,
        expectedBehavior: expectedBehavior.trim() || null,
        actualBehavior: actualBehavior.trim() || null,
        aiDescription: aiDescription || null,
        response: existingReport?.response || null,
      },
      context: {
        pageUrl: normalizedPageUrl,
        routeLabel:
          capturedContext?.route_label || deriveRouteLabelFromUrl(normalizedPageUrl),
        xPosition: existingReport?.x_position ?? xPosition,
        yPosition: existingReport?.y_position ?? yPosition,
        targetSelector: existingReport?.target_selector ?? targetSelector ?? null,
        targetRelativeX:
          existingReport?.target_relative_x ?? targetRelativeX ?? null,
        targetRelativeY:
          existingReport?.target_relative_y ?? targetRelativeY ?? null,
        captureContext: capturedContext,
      },
      workflow: {
        assignedTo: assignedTo || null,
        resolvedBy: resolvedBy || null,
        createdBy: existingReport?.created_by || user.id,
        createdAt: existingReport?.created_at || null,
        updatedAt: existingReport?.updated_at || null,
      },
    });
    const copyText = formatAiFixPayloadForCopy(payload);

    try {
      await navigator.clipboard.writeText(copyText);
      setShowAiPayloadCopied(true);
      if (aiPayloadCopyTimeoutRef.current) {
        window.clearTimeout(aiPayloadCopyTimeoutRef.current);
      }
      aiPayloadCopyTimeoutRef.current = window.setTimeout(
        () => setShowAiPayloadCopied(false),
        1400
      );
    } catch (err) {
      console.error('[DevNotesForm] Failed to copy AI payload', err);
    }
  };

  const trimmedDescription = description.trim();
  const trimmedExpectedBehavior = expectedBehavior.trim();
  const trimmedActualBehavior = actualBehavior.trim();
  const statusValue = status || 'Open';
  const statusRequired =
    shouldRequireExplicitStatusSelection(Boolean(existingReport)) && !status;
  const hasDescription = trimmedDescription.length > 0;
  const hasBehavior =
    trimmedExpectedBehavior.length > 0 || trimmedActualBehavior.length > 0;
  const hasNarrative = hasDescription || hasBehavior;
  const requiresAiBeforeCreate = Boolean(
    aiProvider && !existingReport && !aiDescription && !aiUnavailable
  );
  // A new report can only be created with a task list and at least one type.
  // These are surfaced as validation so Save never silently no-ops.
  const missingTaskList = !existingReport && !taskListId;
  const missingType = !existingReport && selectedTypes.length === 0;
  const storyStepsValid = storySteps.some((s) => s.body.trim().length > 0);
  const submitDisabled = useStoryBuilder
    ? loading || !title.trim() || !storyStepsValid
    : loading || !hasNarrative || statusRequired;
  const submitTitle = useStoryBuilder
    ? !title.trim()
      ? 'Add a title before saving'
      : !storyStepsValid
        ? 'Add at least one step before saving'
        : 'Save user story'
    : !hasNarrative
    ? 'Add a description, expected behavior, or actual behavior'
    : missingTaskList
      ? 'Select a task list before saving'
    : missingType
      ? 'Select at least one type before saving'
    : statusRequired
      ? 'Select a status before saving'
    : requiresAiBeforeCreate
      ? 'Save will start AI clarification before creating the task'
      : existingReport
        ? 'Update'
        : 'Save';
  const aiSeedDescription = hasDescription
    ? trimmedDescription
    : hasBehavior
      ? [trimmedExpectedBehavior, trimmedActualBehavior].filter(Boolean).join('\n')
      : title.trim();
  const narrativeTabs: Array<{ id: NarrativeTab; label: string }> = [
    { id: 'description', label: 'Standard Description' },
    { id: 'issue-details', label: 'Expected Behavior vs Actual' },
  ];

  const saveReport = async (overrides?: {
    description?: string | null;
    aiDescription?: string | null;
    aiReady?: boolean;
  }) => {
    const reportData = {
      task_list_id: taskListId,
      page_url: normalizePageUrl(composePageUrlWithTab(reportPageUrl)),
      x_position: xPosition,
      y_position: yPosition,
      target_selector: targetSelector,
      target_relative_x: targetRelativeX,
      target_relative_y: targetRelativeY,
      types: selectedTypes,
      severity,
      title: title.trim(),
      description: overrides?.description ?? trimmedDescription ?? null,
      expected_behavior: trimmedExpectedBehavior || null,
      actual_behavior: trimmedActualBehavior || null,
      response: null,
      status: statusValue,
      assigned_to: assignedTo,
      resolved_by: resolvedBy,
      approved: existingReport?.approved || false,
      ai_ready: overrides?.aiReady ?? aiReady,
      ai_description: overrides?.aiDescription ?? aiDescription,
      attachments: attachments.length ? attachments : null,
    };

    let result: BugReport | null = null;

    setSubmitError(null);
    setIsSaving(true);
    try {
      if (existingReport) {
        result = await updateTask(existingReport.id, {
          ...reportData,
          capture_context: existingReport.capture_context || capturedContext,
          assigned_to: assignedTo,
          resolved_by: resolvedBy,
        });
      } else {
        result = await createTask({
          ...reportData,
          capture_context: capturedContext,
        });
      }
    } catch (err: any) {
      result = null;
      setSubmitError(err?.message || 'Failed to save. Please try again.');
    } finally {
      setIsSaving(false);
    }

    if (result) {
      setSubmitError(null);
      onSave(result);
    } else {
      // createTask/updateTask returned null (error already logged in the
      // provider). Surface it so the save never fails silently.
      setSubmitError(
        (prev) =>
          prev ||
          'Could not save the task. Please try again, and check that you have access to this project.'
      );
    }
  };

  const handleSaveUserStory = async () => {
    setSubmitAttempted(true);
    if (!title.trim()) {
      setSubmitError('Add a title before saving.');
      return;
    }
    const steps = storySteps.filter((s) => s.body.trim());
    if (steps.length === 0) {
      setSubmitError('Add at least one step before saving.');
      return;
    }

    setSubmitError(null);
    setIsSaving(true);
    let result: { slug?: string | null; error?: string | null } | null = null;
    try {
      result = await createUserStory({
        title: title.trim(),
        description_md: trimmedDescription || null,
        test_url: normalizePageUrl(composePageUrlWithTab(reportPageUrl)) || null,
        steps: steps.map((s) => ({
          body: s.body.trim(),
          url: s.page_url ?? null,
          page_url: s.page_url ?? null,
          x_position: s.x_position ?? null,
          y_position: s.y_position ?? null,
          target_selector: s.target_selector ?? null,
        })),
      });
    } catch (err: any) {
      result = { error: err?.message || 'Failed to save the user story.' };
    } finally {
      setIsSaving(false);
    }

    if (isRecordingStory) stopUserStoryRecording();

    if (result && !result.error) {
      setSubmitError(null);
      // Consumers ignore the report arg (they just close the form on save).
      onSave(undefined as unknown as BugReport);
    } else {
      setSubmitError(result?.error || 'Could not save the user story. Please try again.');
    }
  };

  const handleSubmit = async () => {
    if (useStoryBuilder) {
      await handleSaveUserStory();
      return;
    }
    setSubmitAttempted(true);
    // Tell the user exactly what's missing instead of silently no-opping —
    // a blocked Save with no feedback reads as an "unresponsive" button.
    if (!title.trim()) {
      setSubmitError('Add a title before saving.');
      return;
    }
    if (!hasNarrative) {
      setSubmitError('Add a description, expected behavior, or actual behavior.');
      return;
    }
    if (!taskListId) {
      setSubmitError('Select a task list before saving.');
      return;
    }
    if (selectedTypes.length === 0) {
      setSubmitError('Select at least one type before saving.');
      return;
    }
    if (statusRequired) {
      setSubmitError('Select a status before saving.');
      return;
    }

    setSubmitError(null);

    if (requiresAiBeforeCreate) {
      setShowAiChat(true);
      return;
    }

    await saveReport();
  };

  const getTypeName = (typeId: string) => {
    const type = taskTypes.find((t) => t.id === typeId);
    return type?.name || 'Unknown';
  };

  const getTaskListName = (listId: string) => {
    const list = taskLists.find((l) => l.id === listId);
    return list?.name || '';
  };

  const handleTaskListSelect = (listId: string) => {
    setTaskListId(listId);
    setTaskListSearchTerm('');
    setShowTaskListDropdown(false);
    setPendingTaskListName(null);
  };

  const createTaskListFromValue = async (value: string) => {
    const trimmedValue = value.trim();
    if (!trimmedValue) return;

    const existingList = taskLists.find(
      (list) => list.name.toLowerCase() === trimmedValue.toLowerCase()
    );

    if (existingList) {
      setTaskListId(existingList.id);
      setTaskListSearchTerm('');
      setShowTaskListDropdown(false);
      setPendingTaskListName(null);
      return;
    }

    const created = await createTaskList(trimmedValue);
    if (created) {
      setTaskListId(created.id);
      setTaskListSearchTerm('');
      setShowTaskListDropdown(false);
      setPendingTaskListName(null);
    }
  };

  const handleTaskListKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (pendingTaskListName && e.shiftKey) {
        createTaskListFromValue(pendingTaskListName);
        return;
      }

      const trimmedValue = taskListSearchTerm.trim();
      if (!trimmedValue) return;

      const existingList = taskLists.find(
        (list) => list.name.toLowerCase() === trimmedValue.toLowerCase()
      );
      if (existingList) {
        handleTaskListSelect(existingList.id);
        return;
      }

      setPendingTaskListName(trimmedValue);
    }
  };

  const StatusIcon = statusIcons[statusValue]?.icon || FiAlertCircle;
  const statusColorClass = statusIcons[statusValue]?.colorClass || 'bg-red-100 text-red-800';

  const renderStatusSaveActions = (position: 'header' | 'footer') => (
    <div className="flex items-end gap-2">
      <SearchableSingleSelect
        label="Status"
        options={statusOptions}
        value={status}
        onChange={(value) => setStatus((value as BugReport['status'] | null) ?? null)}
        placeholder="Type to search..."
        isSuperscript
        wrapperClassName={position === 'header' ? 'w-[240px]' : 'w-[260px]'}
        minInputWidthClassName="min-w-[84px]"
      />
      <button
        type="button"
        className="p-1.5 rounded bg-blue-600 text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:hover:bg-slate-300 self-center"
        onClick={handleSubmit}
        disabled={submitDisabled || isSaving}
        aria-label={existingReport ? 'Update' : 'Save'}
        title={submitTitle}
      >
        {loading || isSaving ? (
          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <FiSave size={16} />
        )}
      </button>
    </div>
  );

  const saveErrorMessage = submitError || bugReportingError;
  const renderSaveError = () =>
    saveErrorMessage ? (
      <p
        role="alert"
        className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
      >
        {saveErrorMessage}
      </p>
    ) : null;

  return (
    <div data-devnotes-ui className="relative mx-auto w-full min-w-[320px] max-w-[1040px] rounded-3xl border border-slate-200 bg-gradient-to-b from-white via-slate-50/90 to-slate-100 p-4 shadow-[0_24px_90px_rgba(15,23,42,0.14)] md:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-base font-semibold text-slate-900 md:text-lg">
              {existingReport ? 'Edit Task' : 'Create Task'}
            </span>
            {existingReport && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${statusColorClass}`}
              >
                <StatusIcon size={12} />
                {status}
              </span>
            )}
          </div>
          <p className="max-w-2xl text-sm text-slate-500">
            {existingReport
              ? 'Review the report with clearer field grouping, comments, and workflow controls.'
              : 'Capture the issue with a clear title, narrative, and workflow context.'}
          </p>
        </div>
        <div className="flex flex-col items-end gap-2 sm:flex-row sm:items-center">
          {renderStatusSaveActions('header')}
          <button
            type="button"
            className={ACTION_ICON_BUTTON_CLASS}
            onClick={onCancel}
            aria-label="Cancel"
            title="Cancel"
          >
            <FiX size={16} />
          </button>
        </div>
      </div>

      {existingReport && (
        <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm shadow-slate-900/5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1">
              <FiClock size={12} className="text-slate-400" />
              Created by{' '}
              <span className="font-medium text-slate-700">
                {getFirstName(
                  existingReport.creator?.full_name || existingReport.creator?.email || 'Unknown'
                )}
              </span>
              <span className="text-slate-400">on</span>
              <span className="text-slate-700">{formatCreatedDate(existingReport.created_at)}</span>
            </span>
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-[11px] text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
              onClick={handleCopyTaskId}
              title="Copy task ID"
            >
              <FiCopy size={11} className="text-slate-400" />
              {existingReport.id}
            </button>
            {forgeTaskUrl && (
              <a
                href={forgeTaskUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
                title="Open task in Forge"
              >
                <FiExternalLink size={12} className="text-slate-400" />
                Open in Forge
              </a>
            )}
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
              onClick={handleCopyLink}
              title="Copy shareable link"
            >
              <FiLink2 size={12} className="text-slate-400" />
              Copy Link
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700 transition hover:border-slate-300 hover:bg-slate-100"
              onClick={handleCopyAiPayload}
              title="Copy AI fix payload"
            >
              <FiCopy size={12} className="text-slate-400" />
              Copy AI Payload
            </button>
          </div>
          <div className="relative mt-2 min-h-4">
            {(showCopied || showLinkCopied) && (
              <span className="absolute left-0 top-0 text-xs font-medium text-slate-500 animate-devnotes-fade-up pointer-events-none">
                {showLinkCopied ? 'Link copied!' : 'Copied!'}
              </span>
            )}
            {showAiPayloadCopied && (
              <span className="absolute left-0 top-0 text-xs font-medium text-slate-500 animate-devnotes-fade-up pointer-events-none">
                AI payload copied!
              </span>
            )}
          </div>
        </div>
      )}

      <div className="space-y-5">
        <div>
          <div className={isSuperscriptLabels ? 'relative' : ''}>
            <label className={floatingLabelClass(isSuperscriptLabels)}>
              Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              className={`${FIELD_SURFACE_CLASS} ${CONTROL_INPUT_CLASS}`}
              placeholder="Brief description of the issue"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
        </div>

        {useStoryBuilder ? (
          <DevNotesStoryStepsBuilder
            steps={storySteps}
            onChange={setStorySteps}
            canRecord={canRecordUserStory}
            isRecording={isRecordingStory}
            onStartRecording={startUserStoryRecording}
            onStopRecording={stopUserStoryRecording}
            isSuperscriptLabels={isSuperscriptLabels}
            fieldSurfaceClass={FIELD_SURFACE_CLASS}
            controlInputClass={CONTROL_INPUT_CLASS}
            floatingLabelClass={floatingLabelClass}
            showError={submitAttempted}
          />
        ) : (
        <div>
          <div className="mb-4">
            <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white p-1 shadow-sm shadow-slate-900/5">
              {narrativeTabs.map((tab) => {
                const isActive = activeNarrativeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-sm'
                        : 'bg-transparent text-slate-500 hover:text-slate-700'
                    }`}
                    onClick={() => setActiveNarrativeTab(tab.id)}
                    aria-pressed={isActive}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          {activeNarrativeTab === 'description' ? (
            <div className="space-y-4">
              <div className={isSuperscriptLabels ? 'relative' : ''}>
                <label className={floatingLabelClass(isSuperscriptLabels)}>Description</label>
                <textarea
                  ref={descriptionRef}
                  className={`${FIELD_SURFACE_CLASS} ${CONTROL_TEXTAREA_CLASS}`}
                  placeholder="Detailed description (optional)"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onInput={resizeDescriptionField}
                  rows={5}
                  style={{ minHeight: '120px', height: descriptionHeight }}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className={isSuperscriptLabels ? 'relative' : ''}>
                  <label className={floatingLabelClass(isSuperscriptLabels)}>Expected Behavior</label>
                  <textarea
                    ref={expectedBehaviorRef}
                    className={`${FIELD_SURFACE_CLASS} ${CONTROL_TEXTAREA_CLASS}`}
                    placeholder="What should have happened?"
                    value={expectedBehavior}
                    onChange={(e) => setExpectedBehavior(e.target.value)}
                    onInput={(e) =>
                      resizeBehaviorField(
                        e.currentTarget,
                        e.currentTarget.value,
                        setExpectedBehaviorHeight
                      )
                    }
                    rows={2}
                    style={{
                      minHeight: `${COMPACT_BEHAVIOR_HEIGHT}px`,
                      height: expectedBehaviorHeight,
                    }}
                  />
                </div>
                <div className={isSuperscriptLabels ? 'relative' : ''}>
                  <label className={floatingLabelClass(isSuperscriptLabels)}>Actual Behavior</label>
                  <textarea
                    ref={actualBehaviorRef}
                    className={`${FIELD_SURFACE_CLASS} ${CONTROL_TEXTAREA_CLASS}`}
                    placeholder="What actually happened?"
                    value={actualBehavior}
                    onChange={(e) => setActualBehavior(e.target.value)}
                    onInput={(e) =>
                      resizeBehaviorField(
                        e.currentTarget,
                        e.currentTarget.value,
                        setActualBehaviorHeight
                      )
                    }
                    rows={2}
                    style={{
                      minHeight: `${COMPACT_BEHAVIOR_HEIGHT}px`,
                      height: actualBehaviorHeight,
                    }}
                  />
                </div>
              </div>
            </div>
          )}
          {submitAttempted && !hasNarrative && (
            <p className="mt-3 text-xs font-medium text-rose-600">
              Add a description, expected behavior, or actual behavior.
            </p>
          )}
        </div>
        )}

        {showAiChat && aiProvider && (
          <AiDescriptionChat
            initialDescription={aiSeedDescription}
            context={{
              title,
              page_url: normalizePageUrl(reportPageUrl),
              route_label:
                capturedContext?.route_label || deriveRouteLabelFromUrl(reportPageUrl),
              severity,
              types: selectedTypes,
              target_selector: targetSelector ?? undefined,
              expected_behavior: expectedBehavior || undefined,
              actual_behavior: actualBehavior || undefined,
              capture_context: capturedContext || undefined,
            }}
            aiProvider={aiProvider}
            onAccept={async (refined) => {
              setDescription(refined);
              setAiDescription(refined);
              setAiReady(true);
              setShowAiChat(false);
              if (!existingReport) {
                await saveReport({
                  description: refined,
                  aiDescription: refined,
                  aiReady: true,
                });
              }
            }}
            onSaveWithoutAi={async () => {
              // AI refinement failed or is unavailable — let the user save the
              // report exactly as they wrote it instead of being stuck.
              setAiUnavailable(true);
              setShowAiChat(false);
              if (!existingReport) {
                await saveReport({ aiReady: false });
              }
            }}
            onUserResponded={() => setAiReady(true)}
            onCancel={() => setShowAiChat(false)}
          />
        )}

        {aiDescription && (
          <section className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 shadow-sm shadow-emerald-900/5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
                AI-Reviewed Description
              </span>
              <button
                type="button"
                className="text-xs font-medium text-rose-600 transition hover:text-rose-700"
                onClick={() => {
                  setAiDescription(null);
                  setAiReady(false);
                }}
              >
                Remove
              </button>
            </div>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-800">
              {aiDescription}
            </p>
            <div className="mt-3 flex items-center justify-end">
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-full border border-violet-200 bg-white px-3 py-1.5 text-xs font-medium text-violet-700 transition hover:border-violet-300 hover:bg-violet-50"
                onClick={handleCopyAiPayload}
              >
                <FiCopy size={12} />
                Copy AI Fix Payload
              </button>
            </div>
            {showAiPayloadCopied && (
              <p className="mt-2 text-right text-xs font-medium text-violet-700">
                AI payload copied!
              </p>
            )}
          </section>
        )}

        <section className={SECTION_CARD_CLASS}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            <div className={isSuperscriptLabels ? 'relative' : ''}>
              <label className={floatingLabelClass(isSuperscriptLabels)}>Type</label>
              <div className="relative">
                <div className={`${FIELD_SURFACE_CLASS} flex flex-wrap items-center gap-1.5 px-3 py-2`}>
                  <FiSearch size={14} className="shrink-0 text-slate-400" />
                  {selectedTypes.map((typeId) => (
                    <span
                      key={typeId}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700"
                    >
                      {getTypeName(typeId)}
                      <button
                        type="button"
                        className="ml-0.5 text-slate-400 transition hover:text-slate-700"
                        onClick={() => handleTypeRemove(typeId)}
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                  <input
                    ref={typeInputRef}
                    type="text"
                    className="flex-1 min-w-[120px] dn-flat-input !border-0 !bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                    placeholder="Type to search or add..."
                    value={newTypeName}
                    onChange={(e) => {
                      setPendingTypeName(null);
                      setNewTypeName(e.target.value);
                      setShowTypeDropdown(true);
                    }}
                    onFocus={() => setShowTypeDropdown(true)}
                    onBlur={() => setTimeout(() => setShowTypeDropdown(false), 200)}
                    onKeyDown={handleTypeKeyDown}
                  />
                </div>

                {showTypeDropdown && (
                  <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-20 max-h-[220px] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
                    {availableTypes
                      .filter((type) =>
                        type.name.toLowerCase().includes(newTypeName.toLowerCase())
                      )
                      .map((type) => (
                        <div
                          key={type.id}
                          className="flex items-center justify-between px-3 py-2.5 cursor-pointer transition hover:bg-slate-50"
                          onMouseDown={() => handleTypeSelect(type.id)}
                        >
                          <span className="text-sm text-slate-700">{type.name}</span>
                          {!type.is_default && !isCanonicalUserStoryType(type) && (
                            <button
                              type="button"
                              className="rounded-full p-1 text-rose-500 transition hover:bg-rose-50 hover:text-rose-700"
                              aria-label="Delete type"
                              onMouseDown={(e) => handleDeleteType(type.id, e)}
                            >
                              <FiTrash2 size={12} />
                            </button>
                          )}
                        </div>
                      ))}
                    {newTypeName.trim() &&
                      !taskTypes.some(
                        (t) => t.name.toLowerCase() === newTypeName.trim().toLowerCase()
                      ) && (
                        <div
                          className="cursor-pointer border-t border-slate-100 bg-slate-50 px-3 py-2.5 text-sm text-violet-700 transition hover:bg-violet-50"
                          onMouseDown={() => setPendingTypeName(newTypeName.trim())}
                        >
                          + Queue "{newTypeName.trim()}" for approval
                        </div>
                      )}
                    {availableTypes.length === 0 && !newTypeName.trim() && (
                      <div className="px-3 py-2.5 text-sm text-slate-500">
                        No more types available
                      </div>
                    )}
                  </div>
                )}

                {pendingTypeName && (
                  <div className="absolute left-0 top-[calc(100%+8px)] z-30 rounded-2xl border border-amber-200 bg-white p-3 shadow-xl shadow-slate-900/10">
                    <div className="flex flex-col gap-3">
                      <p className="text-xs font-medium text-slate-700">
                        Add "{pendingTypeName}"? Press Shift+Enter or approve.
                      </p>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                          onClick={() => setPendingTypeName(null)}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="rounded-full border border-amber-300 bg-amber-400 px-3 py-1.5 text-xs font-medium text-slate-900 transition hover:bg-amber-500"
                          onClick={() => createTypeFromValue(pendingTypeName)}
                        >
                          Approve
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <SearchableSingleSelect
              label="Severity"
              options={severityOptions}
              value={severity}
              onChange={(value) => {
                if (!value) return;
                setSeverity(value as typeof severity);
              }}
              placeholder="Search severity..."
              isSuperscript={isSuperscriptLabels}
            />

            {isAdmin && (
              <div className={isSuperscriptLabels ? 'relative' : ''}>
                <div className="space-y-3">
                  <SearchableSingleSelect
                    label="Assignee"
                    options={[{ id: '', label: 'Unassigned' }, ...collaboratorOptions]}
                    value={assignedTo ?? ''}
                    onChange={(value) => setAssignedTo(value || null)}
                    placeholder="Search assignee..."
                    isSuperscript={isSuperscriptLabels}
                  />
                </div>
              </div>
            )}

            <div className={isSuperscriptLabels ? 'relative' : ''}>
              <label className={floatingLabelClass(isSuperscriptLabels)}>Task List</label>
              <div className="relative">
                <div className={`${FIELD_SURFACE_CLASS} flex flex-wrap items-center gap-1.5 px-3 py-2`}>
                  <FiSearch size={14} className="shrink-0 text-slate-400" />
                  {taskListId && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                      {getTaskListName(taskListId)}
                      <button
                        type="button"
                        className="ml-0.5 text-slate-400 transition hover:text-slate-700"
                        onClick={() => setTaskListId('')}
                      >
                        &times;
                      </button>
                    </span>
                  )}
                  <input
                    ref={taskListInputRef}
                    type="text"
                    className="flex-1 min-w-[120px] dn-flat-input !border-0 !bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
                    placeholder="Type to search or add..."
                    value={taskListSearchTerm}
                    onChange={(e) => {
                      setPendingTaskListName(null);
                      setTaskListSearchTerm(e.target.value);
                      setShowTaskListDropdown(true);
                    }}
                    onFocus={() => setShowTaskListDropdown(true)}
                    onBlur={() => setTimeout(() => setShowTaskListDropdown(false), 200)}
                    onKeyDown={handleTaskListKeyDown}
                  />
                </div>

                {showTaskListDropdown && (
                  <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-20 max-h-[220px] overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10">
                    {taskLists
                      .filter((list) =>
                        list.name.toLowerCase().includes(taskListSearchTerm.toLowerCase())
                      )
                      .map((list) => (
                        <div
                          key={list.id}
                          className={`flex items-center justify-between px-3 py-2.5 cursor-pointer transition hover:bg-slate-50 ${
                            list.id === taskListId ? 'bg-slate-50' : ''
                          }`}
                          onMouseDown={() => handleTaskListSelect(list.id)}
                        >
                          <span
                            className={`text-sm text-slate-700 ${
                              list.id === taskListId ? 'font-medium' : ''
                            }`}
                          >
                            {list.name}
                          </span>
                          {list.is_default && (
                            <span className="rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                              Default
                            </span>
                          )}
                        </div>
                      ))}
                    {taskListSearchTerm.trim() &&
                      !taskLists.some(
                        (list) =>
                          list.name.toLowerCase() === taskListSearchTerm.trim().toLowerCase()
                      ) && (
                        <div
                          className="cursor-pointer border-t border-slate-100 bg-slate-50 px-3 py-2.5 text-sm text-violet-700 transition hover:bg-violet-50"
                          onMouseDown={() => setPendingTaskListName(taskListSearchTerm.trim())}
                        >
                          + Queue "{taskListSearchTerm.trim()}" for approval
                        </div>
                      )}
                    {taskLists.length === 0 && !taskListSearchTerm.trim() && (
                      <div className="px-3 py-2.5 text-sm text-slate-500">
                        No task lists available
                      </div>
                    )}
                  </div>
                )}

                {pendingTaskListName && (
                  <div className="absolute left-0 top-[calc(100%+8px)] z-30 rounded-2xl border border-amber-200 bg-white p-3 shadow-xl shadow-slate-900/10">
                    <div className="flex flex-col gap-3">
                      <p className="text-xs font-medium text-slate-700">
                        Add "{pendingTaskListName}"? Press Shift+Enter or approve.
                      </p>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                          onClick={() => setPendingTaskListName(null)}
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          className="rounded-full border border-amber-300 bg-amber-400 px-3 py-1.5 text-xs font-medium text-slate-900 transition hover:bg-amber-500"
                          onClick={() => createTaskListFromValue(pendingTaskListName)}
                        >
                          Approve
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {(() => {
              const showResolvedBy =
                Boolean(existingReport) &&
                (statusValue === 'Closed' || statusValue === 'Resolved') &&
                isAdmin;
              return (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  {showResolvedBy && (
                    <SearchableSingleSelect
                      label="Resolved By"
                      options={[{ id: '', label: 'Not Set' }, ...collaboratorOptions]}
                      value={resolvedBy ?? ''}
                      onChange={(value) => setResolvedBy(value || null)}
                      placeholder="Search resolver..."
                      isSuperscript={isSuperscriptLabels}
                    />
                  )}
                  <div className={`${isSuperscriptLabels ? 'relative' : ''} ${showResolvedBy ? '' : 'md:col-span-2'}`}>
                    <label className={floatingLabelClass(isSuperscriptLabels)}>Page URL</label>
                    <div className={FIELD_SURFACE_CLASS}>
                      <div className="relative flex items-center">
                        <input
                          type="text"
                          className={`w-full border-0 bg-transparent py-2 pl-3 pr-10 text-sm text-slate-900 outline-none placeholder:text-slate-400 ${
                            !existingReport ? 'cursor-not-allowed text-slate-500' : ''
                          }`}
                          value={reportPageUrl}
                          onChange={(e) => setReportPageUrl(e.target.value)}
                          readOnly={!existingReport}
                        />
                        <a
                          href={composePageUrlWithTab(reportPageUrl)}
                          target="_blank"
                          rel="noreferrer"
                          className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          title="Open in new tab"
                        >
                          <FiExternalLink size={14} />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        </section>

        {existingReport && (
          <div>
            <DevNotesDiscussion report={existingReport} />
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex flex-wrap items-center gap-3">
            {existingReport && (onDelete || onArchive) ? (
              <>
                {onArchive && (
                  <button
                    type="button"
                    className={ACTION_ICON_BUTTON_CLASS}
                    onClick={() => setPendingDestructiveAction('archive')}
                    disabled={loading}
                    aria-label="Archive"
                    title="Archive"
                  >
                    <FiArchive size={16} />
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    className={`${ACTION_ICON_BUTTON_CLASS} text-rose-500 hover:text-rose-700`}
                    onClick={() => setPendingDestructiveAction('delete')}
                    disabled={loading}
                    aria-label="Delete"
                    title="Delete"
                  >
                    <FiTrash2 size={16} />
                  </button>
                )}
                {pendingDestructiveAction && (
                  <div className="absolute bottom-[calc(100%+8px)] left-0 z-30 min-w-[260px] rounded-2xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-900/10">
                    <p className="text-sm text-slate-800">
                      {pendingDestructiveAction === 'delete'
                        ? 'Delete this dev note permanently?'
                        : 'Archive this dev note by setting its status to Closed?'}
                    </p>
                    <div className="mt-3 flex justify-end gap-2">
                      <button
                        type="button"
                        className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                        onClick={() => setPendingDestructiveAction(null)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className={`rounded-full px-3 py-1.5 text-xs font-medium text-white transition ${
                          pendingDestructiveAction === 'delete'
                            ? 'bg-rose-500 hover:bg-rose-600'
                            : 'bg-slate-700 hover:bg-slate-800'
                        }`}
                        onClick={async () => {
                          const action = pendingDestructiveAction;
                          setPendingDestructiveAction(null);
                          if (action === 'delete') {
                            await onDelete?.();
                            return;
                          }
                          await onArchive?.();
                        }}
                      >
                        {pendingDestructiveAction === 'delete' ? 'Delete' : 'Archive'}
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            {renderStatusSaveActions('footer')}
          </div>
        </div>
        {proofCaptureEnabled && (
          <div className="mt-3 border-t border-slate-200 pt-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-medium text-slate-500">Proof</span>
              <button
                type="button"
                onClick={handleScreenshot}
                disabled={captureBusy !== null || recorder !== null}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border border-slate-300 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Capture a screenshot of a screen, window, or tab"
              >
                {captureBusy === 'screenshot' ? (
                  <FiLoader size={13} className="animate-spin" />
                ) : (
                  <FiCamera size={13} />
                )}
                Screenshot
              </button>
              {isRecordingSupported() && (
                <button
                  type="button"
                  onClick={handleToggleRecording}
                  disabled={captureBusy !== null}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border text-xs disabled:opacity-50 disabled:cursor-not-allowed ${
                    recorder
                      ? 'border-red-300 text-red-700 hover:bg-red-50'
                      : 'border-slate-300 text-slate-700 hover:bg-slate-50'
                  }`}
                  title={
                    recorder
                      ? 'Stop recording and attach'
                      : 'Record your screen and attach'
                  }
                >
                  {recorder ? <FiSquare size={13} /> : <FiVideo size={13} />}
                  {recorder ? 'Stop recording' : 'Record'}
                </button>
              )}
              {captureBusy === 'upload' && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <FiLoader size={12} className="animate-spin" /> Uploading…
                </span>
              )}
            </div>
            {captureError && (
              <p className="mt-1 text-xs text-red-600">{captureError}</p>
            )}
            {attachments.length > 0 && (
              <ul className="mt-2 space-y-1">
                {attachments.map((a) => (
                  <li
                    key={a.url}
                    className="flex items-center justify-between gap-2 text-xs text-slate-600 bg-slate-50 rounded px-2 py-1"
                  >
                    <a
                      href={a.url}
                      target="_blank"
                      rel="noreferrer"
                      className="truncate hover:underline"
                    >
                      {a.name}
                    </a>
                    <button
                      type="button"
                      onClick={() => removeAttachment(a.url)}
                      className="text-slate-400 hover:text-red-600 shrink-0"
                      aria-label={`Remove ${a.name}`}
                      title="Remove"
                    >
                      <FiX size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {renderSaveError()}
        <div className="mt-2 text-right text-[10px] font-medium tracking-wide text-slate-400">
          DevNotes v{DEVNOTES_VERSION}
        </div>
      </div>
    </div>
  );
}
