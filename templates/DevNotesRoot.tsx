// Render <DevNotesRoot /> once, beside your root component.
import { Suspense, lazy } from 'react';
import type { DevNotesReporter } from './DevNotesMount';

const DevNotesMount = lazy(() => import('./DevNotesMount'));

/** TODO: return the signed-in person if they may report, otherwise null. */
function useReporter(): DevNotesReporter | null {
  return null;
}

export default function DevNotesRoot() {
  const reporter = useReporter();
  if (!reporter) return null;
  return (
    <Suspense fallback={null}>
      <DevNotesMount reporter={reporter} />
    </Suspense>
  );
}
