import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  FiMinus,
  FiSquare,
  FiX,
} from 'react-icons/fi';
import DevNotesForgeBanner from './DevNotesForgeBanner';
import DevNotesTaskListContent from './DevNotesTaskListContent';
import { useTaskListData } from './hooks/useTaskListData';

type DevNotesTaskListModalProps = {
  /** Whether the modal is shown */
  open: boolean;
  /** Called when the modal should close (backdrop, Escape, or the ✕ button) */
  onClose: () => void;
  /** Called when the user wants to navigate to the page where a report was filed */
  onNavigateToPage?: (pageUrl: string, reportId: string) => void;
  /** Title shown at the top */
  title?: string;
};

/**
 * Fully self-contained "All Tasks" modal. Every style is inline so the modal
 * renders correctly even when the host application never imports the package's
 * compiled stylesheet (`dist/styles.css`). Icons come from `react-icons`, which
 * ships as bundled SVG components (not an external stylesheet).
 */
export default function DevNotesTaskListModal({
  open,
  onClose,
  onNavigateToPage,
  title = 'All Tasks',
}: DevNotesTaskListModalProps) {
  const data = useTaskListData();
  const { selectedReport, setSelectedReport } = data;

  // Window-style behavior: the modal panel has a title bar that can be dragged
  // to reposition it, a minimize button that collapses it to just the bar, and
  // a close (exit) button. `pos === null` means "centered" (default).
  const panelRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [minimized, setMinimized] = useState(false);

  const clampPos = useCallback((p: { x: number; y: number }) => {
    if (typeof window === 'undefined') return p;
    const w = panelRef.current?.offsetWidth ?? 0;
    const h = panelRef.current?.offsetHeight ?? 0;
    return {
      x: Math.min(Math.max(p.x, 8), Math.max(8, window.innerWidth - w - 8)),
      y: Math.min(Math.max(p.y, 8), Math.max(8, window.innerHeight - h - 8)),
    };
  }, []);

  const onBarPointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if ((e.target as HTMLElement).closest('button, a')) return;
    const rect = panelRef.current?.getBoundingClientRect();
    dragStateRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect?.left ?? 0,
      originY: rect?.top ?? 0,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* pointer may already be gone */
    }
    e.preventDefault();
  }, []);

  const onBarPointerMove = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const st = dragStateRef.current;
      if (!st || e.pointerId !== st.pointerId) return;
      setPos(
        clampPos({
          x: st.originX + (e.clientX - st.startX),
          y: st.originY + (e.clientY - st.startY),
        })
      );
    },
    [clampPos]
  );

  const onBarPointerEnd = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const st = dragStateRef.current;
    if (!st || e.pointerId !== st.pointerId) return;
    try {
      e.currentTarget.releasePointerCapture(st.pointerId);
    } catch {
      /* ignore */
    }
    dragStateRef.current = null;
  }, []);

  // Reset window state each time the modal is opened.
  useEffect(() => {
    if (open) {
      setMinimized(false);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selectedReport) {
          setSelectedReport(null);
        } else {
          onClose();
        }
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, selectedReport, setSelectedReport]);

  if (!open) return null;

  const windowButtonStyle: CSSProperties = {
    padding: 6,
    borderRadius: 6,
    border: 'none',
    background: 'transparent',
    color: '#6b7280',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
  };

  const titleBar = (
    <div
      onPointerDown={onBarPointerDown}
      onPointerMove={onBarPointerMove}
      onPointerUp={onBarPointerEnd}
      onPointerCancel={onBarPointerEnd}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
        padding: '10px 12px 10px 16px',
        borderBottom: minimized ? 'none' : '1px solid #f3f4f6',
        cursor: 'move',
        userSelect: 'none',
        touchAction: 'none',
        background: '#f9fafb',
        borderRadius: minimized ? 12 : '12px 12px 0 0',
      }}
    >
      <h2 style={{ fontSize: 15, fontWeight: 600, color: '#111827', margin: 0, whiteSpace: 'nowrap' }}>
        {title}
      </h2>
      <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <button
          type="button"
          onClick={() => setMinimized((v) => !v)}
          aria-label={minimized ? 'Restore' : 'Minimize'}
          title={minimized ? 'Restore' : 'Minimize'}
          style={windowButtonStyle}
        >
          {minimized ? <FiSquare size={14} /> : <FiMinus size={16} />}
        </button>
        <button type="button" onClick={onClose} aria-label="Close" title="Close" style={windowButtonStyle}>
          <FiX size={18} />
        </button>
      </div>
    </div>
  );

  // Minimized: just the floating title bar (no backdrop, page stays interactive).
  if (minimized) {
    return (
      <div
        data-devnotes-ui
        role="dialog"
        style={{
          position: 'fixed',
          ...(pos ? { left: pos.x, top: pos.y } : { right: 16, bottom: 16 }),
          zIndex: 9998,
          width: 280,
          borderRadius: 12,
          background: '#ffffff',
          boxShadow: '0 10px 25px -5px rgba(0,0,0,0.25)',
          pointerEvents: 'auto',
          overflow: 'hidden',
        }}
      >
        {titleBar}
      </div>
    );
  }

  return (
    <div
      data-devnotes-ui
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9998,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'auto',
        padding: 16,
      }}
    >
      <div
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.3)' }}
        onClick={() => (selectedReport ? setSelectedReport(null) : onClose())}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        style={{
          ...(pos
            ? { position: 'fixed', left: pos.x, top: pos.y, width: 'min(1024px, calc(100vw - 32px))' }
            : { position: 'relative', width: '100%', maxWidth: 1024 }),
          maxHeight: 'calc(100vh - 32px)',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: 12,
          background: '#ffffff',
          boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)',
          boxSizing: 'border-box',
          overflow: 'hidden',
        }}
      >
        {titleBar}
        <div style={{ padding: 24, overflowY: 'auto' }}>
          <DevNotesForgeBanner style={{ marginBottom: 16 }} />
          <DevNotesTaskListContent data={data} onNavigateToPage={onNavigateToPage} />
        </div>
      </div>
    </div>
  );
}
