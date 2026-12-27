import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import DevNotesLauncher from './DevNotesLauncher';
import DevNotesOverlay from './DevNotesOverlay';
import DevNotesPanel from './DevNotesPanel';
import { useDevNotes } from './DevNotesProvider';
import { warnOnce } from './internal/devWarn';
import {
  DEFAULT_LAUNCHER_POSITION,
  readLauncherPosition,
  storeLauncherPosition,
  type LauncherPosition,
} from './internal/launcherPosition';

type DevNotesButtonProps = {
  /**
   * @deprecated Ignored. The launcher always starts in the lower left, and the
   * person using it can drag it elsewhere. Kept so existing code still compiles.
   */
  position?: 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';
  /**
   * Opens settings the host app keeps for DevNotes. When set, the panel's
   * Settings tab gains a "More settings" button that calls it.
   */
  onSettings?: () => void;
  /** Custom icon component for the launcher */
  icon?: React.ComponentType<{ size?: number; color?: string }>;
  /** Optional: ID of a report to open immediately */
  openReportId?: string | null;
  /** Called when the opened report modal is closed */
  onOpenReportClose?: () => void;
  /** Called when user wants to navigate to a report's page (used by the Tasks tab) */
  onNavigateToPage?: (pageUrl: string, reportId: string) => void;
};

/**
 * DevNotes itself: the floating launcher, the panel it opens, and the marker
 * overlay. Mount it exactly once, at the application root. Everything it draws
 * lives in the `[data-devnotes-layer]` element, outside the host app's markup.
 */
export default function DevNotesButton({
  position,
  onSettings,
  icon,
  openReportId,
  onOpenReportClose,
  onNavigateToPage,
}: DevNotesButtonProps) {
  const { dotContainer, role, isEnabled, setIsEnabled, storagePrefix } = useDevNotes();
  const [panelOpen, setPanelOpen] = useState(false);
  const [moved, setMoved] = useState<LauncherPosition | null>(() =>
    readLauncherPosition(storagePrefix)
  );
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!position || position === 'bottom-left') return;
    warnOnce(
      'launcher-position',
      `position="${position}" is ignored: the launcher always starts in the lower left. Remove the prop.`
    );
  }, [position]);

  const handleMove = useCallback(
    (next: LauncherPosition, settled: boolean) => {
      setMoved(next);
      if (settled) storeLauncherPosition(storagePrefix, next);
    },
    [storagePrefix]
  );

  const resetPosition = useCallback(() => {
    setMoved(null);
    storeLauncherPosition(storagePrefix, null);
  }, [storagePrefix]);

  const closePanel = useCallback(() => {
    setPanelOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
  }, []);

  const handleActivate = () => {
    if (isEnabled) setIsEnabled(false);
    else setPanelOpen(true);
  };

  if (role === 'none') return null;

  return (
    <>
      {dotContainer &&
        createPortal(
          <>
            <DevNotesLauncher
              buttonRef={buttonRef}
              icon={icon}
              panelOpen={panelOpen}
              position={moved ?? DEFAULT_LAUNCHER_POSITION}
              onMove={handleMove}
              onActivate={handleActivate}
            />
            {panelOpen && (
              <DevNotesPanel
                onClose={closePanel}
                onSettings={onSettings}
                onNavigateToPage={onNavigateToPage}
                launcherMoved={moved !== null}
                onResetLauncher={resetPosition}
              />
            )}
          </>,
          dotContainer
        )}
      <DevNotesOverlay openReportId={openReportId} onOpenReportClose={onOpenReportClose} />
    </>
  );
}
