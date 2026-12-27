import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { FiMessageSquare, FiMove, FiX } from 'react-icons/fi';
import { useDevNotes } from './DevNotesProvider';
import {
  LAUNCHER_SIZE,
  clampLauncherPosition,
  type LauncherPosition,
  type Viewport,
} from './internal/launcherPosition';

type DevNotesLauncherProps = {
  buttonRef: RefObject<HTMLButtonElement>;
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  panelOpen: boolean;
  position: LauncherPosition;
  /** Fires continuously while dragging; `settled` marks the final position. */
  onMove: (position: LauncherPosition, settled: boolean) => void;
  onActivate: () => void;
};

/** Pointer travel (px) that turns a press into a drag. */
const DRAG_THRESHOLD = 4;
const CLICK_AFTER_DRAG_MS = 300;
const KEYBOARD_STEP = 16;

const ARROW_STEPS: Record<string, LauncherPosition> = {
  ArrowLeft: { left: -KEYBOARD_STEP, bottom: 0 },
  ArrowRight: { left: KEYBOARD_STEP, bottom: 0 },
  ArrowUp: { left: 0, bottom: KEYBOARD_STEP },
  ArrowDown: { left: 0, bottom: -KEYBOARD_STEP },
};

function badgeStyle(background: string): CSSProperties {
  return {
    position: 'absolute',
    top: -4,
    right: -4,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 20,
    height: 20,
    padding: '0 5px',
    boxSizing: 'border-box',
    borderRadius: 9999,
    border: '2px solid #ffffff',
    background,
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 700,
    lineHeight: 1,
  };
}

/**
 * The floating DevNotes icon: the only DevNotes element visible before someone
 * clicks. Its colours are fixed (dark disc, white ring, shadow) so it stands out
 * on light and dark pages alike.
 */
export default function DevNotesLauncher({
  buttonRef,
  icon: Icon = FiMessageSquare,
  panelOpen,
  position,
  onMove,
  onActivate,
}: DevNotesLauncherProps) {
  const { dotContainer, isEnabled, tasks, forgeStatus } = useDevNotes();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{
    pointerId: number;
    x: number;
    y: number;
    from: LauncherPosition;
    moved: boolean;
  } | null>(null);
  const dragEndedAtRef = useRef(0);

  const measure = (): Viewport => ({
    width: dotContainer?.clientWidth || window.innerWidth,
    height: dotContainer?.clientHeight || window.innerHeight,
  });
  const [viewport, setViewport] = useState(measure);
  useEffect(() => {
    const onResize = () => setViewport(measure());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dotContainer]);

  // Clamped for display only, so a small window never overwrites the choice.
  const shown = clampLauncherPosition(position, viewport);

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    dragEndedAtRef.current = 0; // A new press is a new intention.
    dragRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      from: shown,
      moved: false,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // The pointer may already be gone.
    }
  };

  const draggedTo = (event: ReactPointerEvent<HTMLButtonElement>): LauncherPosition | null => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return null;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return null;
    drag.moved = true;
    return clampLauncherPosition(
      { left: drag.from.left + dx, bottom: drag.from.bottom - dy },
      measure()
    );
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const next = draggedTo(event);
    if (!next) return;
    setDragging(true);
    onMove(next, false);
  };

  const onPointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const next = draggedTo(event);
    dragRef.current = null;
    setDragging(false);
    if (!next) return;
    onMove(next, true);
    dragEndedAtRef.current = Date.now();
  };

  const onPointerCancel = () => {
    const drag = dragRef.current;
    dragRef.current = null;
    setDragging(false);
    if (drag?.moved) onMove(drag.from, true);
  };

  const onClick = (event: ReactMouseEvent) => {
    // The browser sends a click right after the release; a drag is not a click.
    if (Date.now() - dragEndedAtRef.current < CLICK_AFTER_DRAG_MS) {
      event.preventDefault();
      return;
    }
    onActivate();
  };

  const onHandleKeyDown = (event: ReactKeyboardEvent) => {
    const step = ARROW_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    onMove(
      clampLauncherPosition(
        { left: shown.left + step.left, bottom: shown.bottom + step.bottom },
        viewport
      ),
      true
    );
  };

  const dragHandlers = { onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
  const handleVisible = hovered || focused || dragging;
  const openCount = tasks.filter(
    (task) =>
      task.status === 'Open' || task.status === 'In Progress' || task.status === 'Needs Review'
  ).length;

  return (
    <div
      data-devnotes-ui
      data-devnotes-launcher
      data-bug-menu
      style={{
        position: 'absolute',
        left: shown.left,
        bottom: shown.bottom,
        width: LAUNCHER_SIZE,
        height: LAUNCHER_SIZE,
        zIndex: 9990,
        pointerEvents: 'auto',
      }}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <button
        ref={buttonRef}
        type="button"
        data-devnotes-launcher-button
        aria-label={isEnabled ? 'DevNotes: stop placing a marker' : 'DevNotes'}
        title={isEnabled ? 'Stop placing a marker' : 'DevNotes'}
        aria-haspopup="dialog"
        aria-expanded={panelOpen}
        onClick={onClick}
        {...dragHandlers}
        style={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: LAUNCHER_SIZE,
          height: LAUNCHER_SIZE,
          margin: 0,
          padding: 0,
          boxSizing: 'border-box',
          borderRadius: 9999,
          border: '2px solid #ffffff',
          background: isEnabled ? '#dc2626' : '#111827',
          color: '#ffffff',
          boxShadow: '0 0 0 1px rgba(17,24,39,0.35), 0 6px 20px rgba(0,0,0,0.35)',
          cursor: dragging ? 'grabbing' : 'pointer',
          touchAction: 'none',
          userSelect: 'none',
        }}
      >
        {isEnabled ? <FiX size={22} color="#ffffff" /> : <Icon size={22} color="#ffffff" />}
        {forgeStatus?.connected === false ? (
          <span aria-hidden="true" title="Forge is disconnected" style={badgeStyle('#b45309')}>
            !
          </span>
        ) : (
          openCount > 0 && (
            <span aria-hidden="true" style={badgeStyle('#dc2626')}>
              {openCount > 99 ? '99+' : openCount}
            </span>
          )
        )}
      </button>

      <button
        type="button"
        data-devnotes-launcher-handle
        aria-label="Move DevNotes. Drag, or use the arrow keys."
        title="Drag, or use the arrow keys, to move DevNotes"
        onKeyDown={onHandleKeyDown}
        {...dragHandlers}
        style={{
          position: 'absolute',
          top: -10,
          left: -10,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 24,
          height: 24,
          margin: 0,
          padding: 0,
          boxSizing: 'border-box',
          borderRadius: 9999,
          border: '1px solid #9ca3af',
          background: '#ffffff',
          color: '#111827',
          boxShadow: '0 2px 6px rgba(0,0,0,0.3)',
          cursor: dragging ? 'grabbing' : 'grab',
          touchAction: 'none',
          userSelect: 'none',
          // Hidden, not removed: it must stay reachable with the Tab key.
          opacity: handleVisible ? 1 : 0,
          pointerEvents: handleVisible ? 'auto' : 'none',
        }}
      >
        <FiMove size={13} color="#111827" />
      </button>
    </div>
  );
}
