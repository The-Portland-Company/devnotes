'use client';

// Render <DevNotesRoot /> once in the root layout, just before </body>.
import dynamic from 'next/dynamic';
import type { DevNotesReporter } from './DevNotesMount';

const DevNotesMount = dynamic(() => import('./DevNotesMount'), { ssr: false });

/** TODO: return the signed-in person if they may report, otherwise null. */
function useReporter(): DevNotesReporter | null {
  return null;
}

export default function DevNotesRoot() {
  const reporter = useReporter();
  return reporter ? <DevNotesMount reporter={reporter} /> : null;
}
