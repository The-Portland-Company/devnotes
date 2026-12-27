import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react';
import { FiCheckCircle, FiCircle, FiMapPin, FiSquare, FiVideo, FiX } from 'react-icons/fi';
import DevNotesAbout from './DevNotesAbout';
import DevNotesForgeBanner from './DevNotesForgeBanner';
import { useDevNotes } from './DevNotesProvider';
import DevNotesTaskListContent from './DevNotesTaskListContent';
import { useTaskListData } from './hooks/useTaskListData';
import { menuKnobStyle, menuSwitchStyle } from './menuLayout';
import {
  panelButtonStyle,
  panelHeadingStyle,
  panelPrimaryButtonStyle,
  panelTextStyle,
} from './panelStyles';

type DevNotesPanelProps = {
  onClose: () => void;
  onSettings?: () => void;
  onNavigateToPage?: (pageUrl: string, reportId: string) => void;
  launcherMoved: boolean;
  onResetLauncher: () => void;
};

const TABS = [
  { id: 'report', label: 'Report' },
  { id: 'tasks', label: 'Tasks' },
  { id: 'about', label: 'About' },
  { id: 'settings', label: 'Settings' },
] as const;
type TabId = (typeof TABS)[number]['id'];

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]';

/** The modal the launcher opens. Everything DevNotes offers is reached from here. */
export default function DevNotesPanel({
  onClose,
  onSettings,
  onNavigateToPage,
  launcherMoved,
  onResetLauncher,
}: DevNotesPanelProps) {
  const [tab, setTab] = useState<TabId>('report');
  const taskData = useTaskListData();
  const { selectedReport, setSelectedReport } = taskData;
  const panelRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});
  const id = useId();

  const reportOpen = tab === 'tasks' && selectedReport !== null;
  /** Escape and the backdrop leave an open report first, then close the panel. */
  const dismiss = () => (reportOpen ? setSelectedReport(null) : onClose());
  const dismissRef = useRef(dismiss);
  dismissRef.current = dismiss;

  useEffect(() => {
    tabRefs.current.report?.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      // An open suggestion list inside the form handles Escape itself.
      if (event.key === 'Escape' && !event.defaultPrevented) dismissRef.current();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const keepFocusInside = (event: ReactKeyboardEvent) => {
    if (event.key !== 'Tab' || !panelRef.current) return;
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (item) => item.tabIndex >= 0
    );
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey ? active === first : active === last) {
      event.preventDefault();
      (event.shiftKey ? last : first)?.focus();
    }
  };

  const onTabKeyDown = (event: ReactKeyboardEvent) => {
    const index = TABS.findIndex((item) => item.id === tab);
    const target = {
      ArrowRight: (index + 1) % TABS.length,
      ArrowLeft: (index - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    setTab(TABS[target].id);
    tabRefs.current[TABS[target].id]?.focus();
  };

  const navigate =
    onNavigateToPage &&
    ((pageUrl: string, reportId: string) => {
      onClose();
      onNavigateToPage(pageUrl, reportId);
    });

  return (
    <div
      data-devnotes-ui
      data-devnotes-panel
      onKeyDown={keepFocusInside}
      style={{
        position: 'absolute',
        inset: 0,
        // Above markers, whose z-index follows the host element they point at.
        zIndex: 2147483000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        boxSizing: 'border-box',
        pointerEvents: 'auto',
      }}
    >
      <div
        data-devnotes-backdrop
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.4)' }}
        onClick={dismiss}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          width: '100%',
          maxWidth: 960,
          height: 720,
          maxHeight: '100%',
          boxSizing: 'border-box',
          overflow: 'hidden',
          borderRadius: 12,
          background: '#ffffff',
          color: '#1f2937',
          colorScheme: 'light',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.45)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 12px 4px 20px',
          }}
        >
          <h2
            id={`${id}-title`}
            style={{ margin: 0, fontSize: 17, fontWeight: 600, color: '#111827' }}
          >
            DevNotes
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 36,
              height: 36,
              padding: 0,
              border: 'none',
              borderRadius: 8,
              background: 'transparent',
              color: '#4b5563',
              cursor: 'pointer',
            }}
          >
            <FiX size={18} />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="DevNotes sections"
          onKeyDown={onTabKeyDown}
          style={{
            display: 'flex',
            flexShrink: 0,
            gap: 4,
            padding: '0 12px',
            borderBottom: '1px solid #e5e7eb',
          }}
        >
          {TABS.map((item) => {
            const selected = item.id === tab;
            return (
              <button
                key={item.id}
                ref={(element) => {
                  tabRefs.current[item.id] = element;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${item.id}`}
                aria-selected={selected}
                aria-controls={selected ? `${id}-panel` : undefined}
                tabIndex={selected ? 0 : -1}
                onClick={() => setTab(item.id)}
                style={{
                  minHeight: 40,
                  padding: '8px 10px',
                  border: 'none',
                  borderBottom: `2px solid ${selected ? '#1d4ed8' : 'transparent'}`,
                  borderRadius: 0,
                  background: 'transparent',
                  color: selected ? '#1d4ed8' : '#4b5563',
                  fontSize: 14,
                  fontWeight: 500,
                  cursor: 'pointer',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`${id}-panel`}
          aria-labelledby={`${id}-tab-${tab}`}
          tabIndex={0}
          style={{
            flex: 1,
            minHeight: 0,
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            padding: 20,
            boxSizing: 'border-box',
          }}
        >
          <DevNotesForgeBanner style={{ marginBottom: 16 }} />
          {tab === 'report' && <ReportTab onClose={onClose} />}
          {tab === 'tasks' && (
            <DevNotesTaskListContent data={taskData} onNavigateToPage={navigate} />
          )}
          {tab === 'about' && <DevNotesAbout />}
          {tab === 'settings' && (
            <SettingsTab
              launcherMoved={launcherMoved}
              onResetLauncher={onResetLauncher}
              onSettings={
                onSettings &&
                (() => {
                  onClose();
                  onSettings();
                })
              }
            />
          )}
        </div>
      </div>
    </div>
  );
}

function ReportTab({ onClose }: { onClose: () => void }) {
  const {
    setIsEnabled,
    canRecordUserStory,
    isRecordingStory,
    startUserStoryRecording,
    stopUserStoryRecording,
  } = useDevNotes();

  return (
    <div style={{ maxWidth: 560 }}>
      <h3 style={panelHeadingStyle}>Report something on this page</h3>
      <p style={panelTextStyle}>
        Report a bug, ask for a change, suggest a feature or leave general feedback. Click the spot
        it is about, then click the marker to write the details.
      </p>
      <button
        type="button"
        style={panelPrimaryButtonStyle}
        onClick={() => {
          onClose();
          setIsEnabled(true);
        }}
      >
        <FiMapPin size={16} /> Place a marker
      </button>

      {canRecordUserStory && (
        <div style={{ marginTop: 28 }}>
          <h3 style={panelHeadingStyle}>Record a user story</h3>
          <p style={panelTextStyle}>
            Turns what you click, type and open into test steps. Text you enter is recorded, except
            in password fields. You review the steps before saving.
          </p>
          <button
            type="button"
            style={panelButtonStyle}
            onClick={() => {
              onClose();
              if (isRecordingStory) stopUserStoryRecording();
              else startUserStoryRecording();
            }}
          >
            {isRecordingStory ? <FiSquare size={16} /> : <FiVideo size={16} />}
            {isRecordingStory ? 'Stop recording' : 'Start recording'}
          </button>
        </div>
      )}
    </div>
  );
}

function SettingsTab({
  launcherMoved,
  onResetLauncher,
  onSettings,
}: {
  launcherMoved: boolean;
  onResetLauncher: () => void;
  onSettings?: () => void;
}) {
  const {
    showTasksAlways,
    setShowTasksAlways,
    hideResolvedClosed,
    setHideResolvedClosed,
    showStepDots,
    setShowStepDots,
  } = useDevNotes();

  return (
    <div style={{ maxWidth: 560, display: 'flex', flexDirection: 'column', gap: 28 }}>
      <section>
        <h3 style={panelHeadingStyle}>Markers</h3>
        <Toggle label="Show Tasks Always" on={showTasksAlways} onChange={setShowTasksAlways} />
        <Toggle
          label="Hide Resolved/Closed"
          on={hideResolvedClosed}
          onChange={setHideResolvedClosed}
        />
        <Toggle label="Show Step Dots" on={showStepDots} onChange={setShowStepDots} />
      </section>

      <section>
        <h3 style={panelHeadingStyle}>Launcher position</h3>
        <p style={panelTextStyle}>
          {launcherMoved
            ? 'You moved the DevNotes icon. This browser remembers where.'
            : 'The DevNotes icon is in the lower left. Drag its handle to move it.'}
        </p>
        <button
          type="button"
          disabled={!launcherMoved}
          onClick={onResetLauncher}
          style={{
            ...panelButtonStyle,
            ...(launcherMoved ? {} : { opacity: 0.5, cursor: 'not-allowed' }),
          }}
        >
          Reset to lower left
        </button>
      </section>

      <Connections />

      {onSettings && (
        <section>
          <button type="button" style={panelButtonStyle} onClick={onSettings}>
            More settings
          </button>
        </section>
      )}
    </div>
  );
}

function Toggle({
  label,
  on,
  onChange,
}: {
  label: string;
  on: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
        width: '100%',
        minHeight: 40,
        padding: '4px 0',
        border: 'none',
        background: 'transparent',
        color: '#1f2937',
        fontSize: 14,
        textAlign: 'left',
        cursor: 'pointer',
      }}
    >
      {label}
      <span aria-hidden="true" style={menuSwitchStyle(on, '#15803d')}>
        <span style={menuKnobStyle(on)} />
      </span>
    </button>
  );
}

function Connections() {
  const {
    adapter,
    appLinkStatus,
    capabilities,
    forgeStatus,
    refreshAppLinkStatus,
    refreshCapabilities,
    role,
  } = useDevNotes();
  const [confirming, setConfirming] = useState(false);
  const [unlinkError, setUnlinkError] = useState<string | null>(null);

  const forge = ((): { connected: boolean; detail: string } => {
    if (forgeStatus?.connected === false) {
      return { connected: false, detail: 'The server cannot reach Focus: Forge.' };
    }
    if (!appLinkStatus) {
      return { connected: false, detail: 'The connection could not be checked.' };
    }
    if (!appLinkStatus.linked) {
      return { connected: false, detail: 'Not configured. Reports cannot be saved yet.' };
    }
    if (appLinkStatus.projectMatched === false) {
      return {
        connected: false,
        detail: `A credential is set, but the project${
          appLinkStatus.projectName ? ` "${appLinkStatus.projectName}"` : ''
        } was not found.`,
      };
    }
    return {
      connected: true,
      detail: appLinkStatus.projectName
        ? `Connected. Reports go to "${appLinkStatus.projectName}".`
        : 'Connected.',
    };
  })();

  const storage = capabilities.attachmentStorage;
  const shareConnected = storage?.provider === 'snap-shoot-share' && storage.configured;
  const shareDetail = shareConnected
    ? 'Connected. Screenshots and recordings are stored here.'
    : storage?.configured
      ? 'Not configured. This app stores screenshots and recordings somewhere else.'
      : capabilities.attachments
        ? 'Unknown. The server does not say where it stores screenshots and recordings.'
        : 'Not configured. Screenshots and recordings are turned off.';

  // The built-in server refuses to change the link from a browser; only backends
  // that implement those routes themselves can be unlinked here.
  const canUnlink =
    role === 'admin' &&
    capabilities.appLink &&
    capabilities.appLinkManagedBy !== 'server' &&
    appLinkStatus?.linked === true;

  const unlink = async () => {
    setConfirming(false);
    setUnlinkError(null);
    try {
      await adapter.unlinkApp();
      await refreshAppLinkStatus();
    } catch (error) {
      setUnlinkError(error instanceof Error ? error.message : 'Could not unlink.');
    }
  };

  return (
    <section>
      <h3 style={panelHeadingStyle}>Connections</h3>
      <Connection name="Focus: Forge" connected={forge.connected} detail={forge.detail}>
        {canUnlink &&
          (confirming ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              <button type="button" style={panelButtonStyle} onClick={unlink}>
                Unlink Focus: Forge
              </button>
              <button type="button" style={panelButtonStyle} onClick={() => setConfirming(false)}>
                Keep it
              </button>
            </div>
          ) : (
            <button type="button" style={panelButtonStyle} onClick={() => setConfirming(true)}>
              Unlink
            </button>
          ))}
        {unlinkError && (
          <p role="alert" style={{ ...panelTextStyle, color: '#b91c1c', margin: '8px 0 0' }}>
            {unlinkError}
          </p>
        )}
      </Connection>
      <Connection name="Snap Shoot Share" connected={shareConnected} detail={shareDetail} />
      <p style={{ ...panelTextStyle, marginTop: 12 }}>
        Credentials for both are set on the server by a developer. They are never entered here.
      </p>
      <button
        type="button"
        style={panelButtonStyle}
        onClick={() => {
          void refreshCapabilities();
          void refreshAppLinkStatus();
        }}
      >
        Check again
      </button>
    </section>
  );
}

const connectionDetailStyle: CSSProperties = { ...panelTextStyle, margin: '2px 0 8px' };

function Connection({
  name,
  connected,
  detail,
  children,
}: {
  name: string;
  connected: boolean;
  detail: string;
  children?: ReactNode;
}) {
  const Icon = connected ? FiCheckCircle : FiCircle;
  return (
    <div style={{ display: 'flex', gap: 10, padding: '8px 0' }}>
      <Icon
        size={18}
        aria-hidden="true"
        color={connected ? '#15803d' : '#6b7280'}
        style={{ flexShrink: 0, marginTop: 1 }}
      />
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>{name}</div>
        <p style={connectionDetailStyle}>{detail}</p>
        {children}
      </div>
    </div>
  );
}
