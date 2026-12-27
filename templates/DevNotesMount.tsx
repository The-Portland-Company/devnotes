'use client';

// Everything DevNotes. DevNotesRoot loads this file only for people who may
// report, so nobody else downloads it. Do not import it anywhere else.
import { useMemo } from 'react';
import {
  DevNotesButton,
  DevNotesProvider,
  createDevNotesClient,
  type DevNotesAppIdentity,
} from '@the-portland-company/devnotes';
import '@the-portland-company/devnotes/styles.css';

// Shown in the About tab and saved with every report.
const APP: DevNotesAppIdentity = {
  name: 'My app',
  // url: 'https://www.example.com',
  // repositoryUrl: 'https://github.com/example/my-app',
};

export type DevNotesReporter = {
  id: string;
  email: string;
  fullName?: string;
  /** Sent to /api/devnotes as a bearer token. Leave empty if you use cookies. */
  accessToken?: string;
};

export default function DevNotesMount({ reporter }: { reporter: DevNotesReporter }) {
  const { id, email, fullName, accessToken = '' } = reporter;
  const adapter = useMemo(
    () => createDevNotesClient({ getAuthToken: () => accessToken }),
    [accessToken]
  );
  const user = useMemo(() => ({ id, email, fullName }), [id, email, fullName]);

  return (
    <DevNotesProvider adapter={adapter} user={user} config={{ app: APP }}>
      <DevNotesButton />
    </DevNotesProvider>
  );
}
