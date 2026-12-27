import type { CSSProperties, ReactNode } from 'react';
import { useDevNotes } from './DevNotesProvider';
import { toSafeHttpUrl } from './internal/appIdentity';
import { panelHeadingStyle, panelTextStyle } from './panelStyles';
import { DEVNOTES_VERSION } from './version';

const listStyle: CSSProperties = {
  ...panelTextStyle,
  margin: 0,
  paddingLeft: 20,
  listStyle: 'disc',
};
const itemStyle: CSSProperties = { marginBottom: 6 };

/**
 * The About tab. The two lists are a promise to the reporter: when you change
 * what captureContext, proofCapture, storyRecorder, the provider or the server
 * sends or stores, change them too.
 */
export default function DevNotesAbout() {
  const { app, aiProvider, canRecordUserStory, capabilities } = useDevNotes();

  const collected: ReactNode[] = [
    'What you write: the title, description, expected and actual behavior, type, severity, status, assignee, and any comments.',
    'The full page address, where you put the marker, and a technical description of the page element under it. Values in the address that look like secrets, such as tokens and passwords, are removed.',
    'Your browser name and full browser identifier, operating system platform, language, time zone, screen size, window size and pixel density, and the time.',
    'Your name, email address and user ID, as this app knows them.',
    ...(app ? ['The app details shown above.'] : []),
    ...(capabilities.attachments
      ? [
          'Screenshots and screen recordings, only when you press the button and choose what to share. They are uploaded as soon as you take them, before the report is saved. Recordings have no sound.',
        ]
      : []),
    ...(canRecordUserStory
      ? [
          'When you record a user story: what you click, the text you enter, the options you choose and the pages you open, until you stop. Password fields are masked. Nothing is sent until you save it.',
        ]
      : []),
    ...(aiProvider
      ? [
          "When you use the AI review: your draft, your answers and the page and browser details above go to this app's AI provider.",
        ]
      : []),
  ];

  const notCollected: ReactNode[] = [
    'Your screen, unless you take a screenshot or recording yourself.',
    'Sound or camera.',
    canRecordUserStory
      ? 'Your clicks and typing in this app, unless you start a user story recording.'
      : 'Your clicks and typing in this app.',
    'Cookies, passwords, console messages or network traffic.',
  ];

  return (
    <div style={{ maxWidth: 600, display: 'flex', flexDirection: 'column', gap: 24 }}>
      <section>
        <h3 style={panelHeadingStyle}>What DevNotes is for</h3>
        <p style={{ ...panelTextStyle, margin: 0 }}>
          DevNotes lets you report a problem or an idea from the exact place you noticed it, with
          enough evidence that a developer can act on it without asking you a follow-up question.
        </p>
      </section>

      {app && (
        <section>
          <h3 style={panelHeadingStyle}>This app</h3>
          <p style={{ ...panelTextStyle, margin: '0 0 6px', color: '#111827', fontWeight: 500 }}>
            {app.name}
          </p>
          {app.description && <p style={panelTextStyle}>{app.description}</p>}
          <AppLink label="Website" url={app.url} />
          <AppLink label="App store" url={app.appStoreUrl} />
          <AppLink label="Source repository" url={app.repositoryUrl} />
        </section>
      )}

      <section>
        <h3 style={panelHeadingStyle}>What a report includes</h3>
        <ul style={listStyle}>
          {collected.map((item, index) => (
            <li key={index} style={itemStyle}>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 style={panelHeadingStyle}>What DevNotes does not collect</h3>
        <ul style={listStyle}>
          {notCollected.map((item, index) => (
            <li key={index} style={itemStyle}>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 style={panelHeadingStyle}>Where it goes</h3>
        <p style={panelTextStyle}>
          Reports go through this app&apos;s own server and are saved in Focus: Forge. The team may
          also be emailed about new reports. This browser remembers your DevNotes settings, the
          icon&apos;s position and recorded step markers.
        </p>
        <p style={{ ...panelTextStyle, margin: 0 }}>Version {DEVNOTES_VERSION}</p>
      </section>
    </div>
  );
}

function AppLink({ label, url }: { label: string; url?: string }) {
  const href = toSafeHttpUrl(url);
  if (!href) return null;
  return (
    <p style={{ ...panelTextStyle, margin: '0 0 4px', overflowWrap: 'anywhere' }}>
      {label}:{' '}
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        style={{ color: '#1d4ed8', textDecoration: 'underline' }}
      >
        {href}
      </a>
    </p>
  );
}
