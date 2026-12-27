# @the-portland-company/devnotes

A self-contained feedback overlay that sits on top of a React or Next.js app, so people can report bugs and ideas from the exact spot they noticed them.

<!-- devnotes-charter:start -->
<!-- Generated from CHARTER.md by scripts/sync-charter.mjs. Edit CHARTER.md instead. -->

## DevNotes charter

**DevNotes is a self-contained feedback overlay, installed from npm, that sits on top of an existing application. It is never part of that application.**

The words **must**, **must not** and **may** below are requirements. If a request, an existing install or a code example conflicts with this charter, the charter wins: stop and tell the human instead of building around it.

### Mission

Let anyone using an application, human or AI agent, report a problem or an idea from the exact place they noticed it, with enough evidence that a developer can act on the report without asking a follow-up question.

DevNotes accepts four kinds of report: **bug**, **revision request**, **feature request** and **general feedback**.

### Vocabulary

| Term | Meaning |
|---|---|
| Host app | The website or application DevNotes is installed in. |
| Overlay | Everything DevNotes draws. It lives in its own layer above the host app. |
| Launcher | The floating DevNotes icon. The only DevNotes element visible before someone clicks. |
| Panel | The modal the launcher opens. It has four tabs: Report, Tasks, About and Settings. |
| Marker | The pin a reporter places on the page to show where the issue is. |
| Reporter | The person or AI agent filing the report. |

### Required behavior

1. **Launcher.** It floats in the **lower left** of every page of the host app where the reporter is authorized. On hover or keyboard focus it shows a drag handle, so it can be moved when it covers something. The chosen position is remembered in that browser.
2. **Panel.** Clicking the launcher opens the panel. Everything DevNotes offers is reached from it:
   - **Report** files a new report.
   - **Tasks** lists the reports the reporter may see.
   - **About** says what DevNotes is, what it is for, what it collects and what it does not collect.
   - **Settings** shows and manages preferences and connections, including Focus: Forge and Snap Shoot Share.
3. **Evidence.** A report captures as much as is available: marker coordinates and page element, page URL, browser and screen details, screenshots, screen recordings, and the host app's identity (name, website or app store URL, GitHub repository URL).
4. **AI review before saving.** When an AI provider is connected, it reviews the draft using what it knows of the host app's codebase, asks the reporter clarifying questions and proposes a refined report. The reporter approves the final text. Without a provider, reporting still works.
5. **Focus: Forge** is the system of record. Every report is saved there through its API. DevNotes has no database of its own.
6. **Snap Shoot Share** stores screenshots and recordings through its API. The report holds the links.

### Boundaries

DevNotes **must not**:

- add a page, route, tab, menu item, link or navigation entry to the host app;
- be placed inside the host app's header, sidebar, admin area or page content;
- change the host app's styling, or take on the host app's styling;
- render for people who are not authorized to report, or make them download its code;
- send a Focus: Forge or Snap Shoot Share credential to the browser.

### The only changes allowed in a host app

1. The npm dependency.
2. **One** mount of the launcher, at the application root, so it covers every page. It is loaded only for authorized reporters.
3. **One** server endpoint, `/api/devnotes`, which holds the credentials and checks authorization. It is an API endpoint, not a page.
4. Server environment variables.
5. The `devnotes-check` command in the host app's build, and the DevNotes note in its `AGENTS.md`.

Anything else is out of bounds. If a host app needs something DevNotes lacks, add it to this package, not to the host app.

### Correct and incorrect installs

| Correct | Incorrect |
|---|---|
| One launcher mounted at the application root | A `/admin/devnotes` page |
| Lower left on every page | A "DevNotes" tab beside Orders and Products |
| Task list opened from the panel | `<DevNotesTaskList />` placed in a page |
| Upload code provided by this package | Upload code copied into the host app |

<!-- devnotes-charter:end -->

## Install

```bash
npm install @the-portland-company/devnotes
npx devnotes-setup
```

`devnotes-setup` works in Next.js apps and in React apps with an Express, Fastify, Koa or Hono server. It never overwrites a file. It adds:

- the `/api/devnotes` endpoint;
- `DevNotesRoot.tsx` and `DevNotesMount.tsx`, which load the launcher only for authorized reporters;
- a `devnotes:check` script in `package.json`;
- a short DevNotes note in `AGENTS.md`.

It then prints the steps only you can do: decide who may report, set the server variables, render `<DevNotesRoot />`, and add the check to your build.

Needs React 18 or 19, and Node 18 or later.

## Mount the launcher

Render it once, at the application root. It wraps nothing and needs no page of its own.

```tsx
// app/layout.tsx
import DevNotesRoot from '@/components/DevNotesRoot';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <DevNotesRoot />
      </body>
    </html>
  );
}
```

`DevNotesRoot` decides who sees DevNotes and loads the rest on demand:

```tsx
'use client';
import dynamic from 'next/dynamic';

const DevNotesMount = dynamic(() => import('./DevNotesMount'), { ssr: false });

export default function DevNotesRoot() {
  const reporter = useReporter(); // yours: the signed-in person, or null
  return reporter ? <DevNotesMount reporter={reporter} /> : null;
}
```

`DevNotesMount` is the only file that imports the package:

```tsx
import {
  DevNotesButton,
  DevNotesProvider,
  createDevNotesClient,
} from '@the-portland-company/devnotes';
import '@the-portland-company/devnotes/styles.css';

<DevNotesProvider adapter={adapter} user={user} config={{ app }}>
  <DevNotesButton />
</DevNotesProvider>
```

`adapter` comes from `createDevNotesClient({ getAuthToken })` and `user` is `{ id, email, fullName? }`. Keep both stable between renders with `useMemo`.

### Name your app

`config.app` is shown in the About tab and saved with every report:

```ts
const app = {
  name: 'Example Store',
  description: 'Online shop and order management',
  url: 'https://www.example.com',
  repositoryUrl: 'https://github.com/example/store',
  appStoreUrl: 'https://apps.apple.com/app/id000000000',
};
```

Only `name` is required. Addresses that are not `http` or `https` are dropped.

### Other options

| Option | Where | What it does |
|---|---|---|
| `role` | `config` | `admin`, `contributor`, `reporter` (sees only their own reports) or `none` (renders nothing) |
| `storagePrefix` | `config` | Prefix for what DevNotes remembers in the browser. Default `devnotes` |
| `aiProvider`, `requireAi`, `disableAi` | `config` | Connects your AI provider to the report form |
| `onCreateUserStory` | `config` | Turns on user story recording and saves the result |
| `icon` | `DevNotesButton` | Your own launcher icon |
| `openReportId`, `onOpenReportClose` | `DevNotesButton` | Opens a report by ID |
| `onNavigateToPage` | `DevNotesButton` | Goes to the page a report was filed on |
| `onSettings` | `DevNotesButton` | Adds a "More settings" button to the Settings tab |

`position` is ignored. The launcher starts in the lower left, and each person can drag it.

## Server endpoint

One endpoint, `/api/devnotes`, holds the credentials and decides who may report. `getCurrentUser` must return `null` for anyone who may not.

### Next.js

```ts
// app/api/devnotes/[...slug]/route.ts
import {
  createNextDevNotesHandler,
  createSnapShootShareUploadHandler,
} from '@the-portland-company/devnotes/next';

const handler = createNextDevNotesHandler({
  forge: {
    baseUrl: process.env.FOCUS_FORGE_BASE_URL!,
    pat: process.env.FOCUS_FORGE_PAT!,
    projectName: process.env.FOCUS_FORGE_PROJECT_NAME || null,
  },
  uploadAttachment: createSnapShootShareUploadHandler({
    token: process.env.SSS_UPLOAD_TOKEN,
    baseUrl: process.env.SSS_BASE_URL,
  }),
  async getCurrentUser(request) {
    const user = await userFromRequest(request); // yours
    return user?.canReport ? { id: user.id, email: user.email, fullName: user.name } : null;
  },
});

export const GET = handler;
export const POST = handler;
export const PATCH = handler;
export const DELETE = handler;
export const PUT = handler;
export const OPTIONS = handler;
```

### Express

`createExpressDevNotesHandler` from `@the-portland-company/devnotes/express` takes the same options.

```ts
app.use('/api/devnotes', express.json(), createExpressDevNotesHandler(options));
```

Do not put a multipart parser such as `multer` in front of it. The handler reads uploads itself.

### Deno

`createDenoDevNotesHandler` from `@the-portland-company/devnotes/deno` takes the same options, plus `corsHeaders` when the browser calls another origin.

```ts
Deno.serve((request) =>
  new URL(request.url).pathname.startsWith('/api/devnotes')
    ? devNotesHandler(request)
    : new Response('Not found', { status: 404 })
);
```

### Screenshots and recordings

`createSnapShootShareUploadHandler({ token, baseUrl? })` stores them in Snap Shoot Share. It accepts WebM and MP4 recordings up to 150 MB and PNG screenshots up to 10 MB. Without a token, the capture buttons are hidden and Settings shows Snap Shoot Share as not configured.

`uploadAttachment` also accepts your own function, or `createForgeProofUploadHandler`, which uses Focus: Forge's storage.

### Server variables

| Variable | Needed for |
|---|---|
| `FOCUS_FORGE_BASE_URL` | Address of Focus: Forge |
| `FOCUS_FORGE_PAT` | Saving and reading reports |
| `FOCUS_FORGE_PROJECT_NAME` | Choosing the project reports go to |
| `SSS_UPLOAD_TOKEN` | Screenshots and recordings |
| `SSS_BASE_URL` | Optional. A different Snap Shoot Share address |

## Check the install

`devnotes-check` fails when DevNotes is installed in a way the charter forbids. Run it before your build:

```json
{
  "scripts": {
    "devnotes:check": "devnotes-check",
    "build": "devnotes-check && next build"
  }
}
```

It reports the file, the line and the fix for each problem:

| Rule | Finds |
|---|---|
| `devnotes-page` | A page file or React Router route for DevNotes |
| `devnotes-nav` | A link, tab or menu entry that goes to a DevNotes page |
| `embedded-ui` | `DevNotesTaskList`, `DevNotesTaskListModal`, `DevNotesMenu` or `DevNotesForm` used in the app |
| `multiple-launchers` | More than one `<DevNotesButton />` |
| `launcher-position` | A `position` other than `bottom-left` |
| `dist-import` | Imports of the package's internal files |

It reads source text, so it cannot follow an address or a component name built at run time.

If a finding is a deliberate exception, record it in `devnotes-check.json`. Every entry needs a reason, and every run prints them all.

```json
{
  "allow": [
    {
      "rule": "devnotes-nav",
      "file": "src/blog/index.tsx",
      "reason": "Links to an article about DevNotes, not to a DevNotes page"
    }
  ]
}
```

## Implementation status

The charter describes what DevNotes must be. These parts are not fully there in this version:

- **AI review does not know your codebase.** The package has no AI of its own and does not read code. `config.aiProvider` is a hook: your provider receives the draft, the conversation and the page details. It can use your codebase only if you build that into it.
- **User stories are saved by your code.** Recorded user stories go to your `onCreateUserStory` function, not through DevNotes to Focus: Forge.
- **Secrets in page addresses are found by name.** Values of query parameters named like a token, code, key, password, session or signature are replaced with `REDACTED`, and a hash fragment that contains one is dropped. A secret inside the path itself, such as `/reset/abc123`, is not recognized.
- **Screenshot links expire.** Snap Shoot Share returns a time-limited link for screenshots. Recording links are permanent.
- **Host styles can still reach in.** DevNotes styles never match host elements, and inherited host styles are reset. There is no Shadow DOM, though, so a broad host rule such as `button { … !important }` can still affect DevNotes.
- **DevNotes reads two things from the host page's look.** The report form follows the host's light or dark setting, and the host page's cursor becomes a crosshair while a marker is being placed.
- **Keeping the code from unauthorized people depends on the mount.** The generated files load it on demand. A direct import at the root would send it to everyone.

## Upgrading

See [CHANGELOG.md](CHANGELOG.md). Moving to 0.8.0 changes the launcher and may need changes in your app.
