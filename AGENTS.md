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

# Project Notes — @the-portland-company/devnotes

## npm publishing — use the 2FA-bypass token in `.env` (no OTP needed)

Publishing this package uses the granular access token in `.env` (`NPM_TOKEN`).
As of 2026-06-27 this token is configured with **`bypass_2fa: true`**, so
`npm publish` works **non-interactively — no OTP, no passkey, no recovery codes.**

Verify the active token any time with:
`curl -s -H "Authorization: Bearer $NPM_TOKEN" https://registry.npmjs.org/-/npm/v1/tokens`
— confirm `"bypass_2fa": true`, write scope on `@the-portland-company/devnotes`,
and that `expiry` hasn't passed (**current token expires 2026-09-25**).

**Token rotation:** when it nears expiry or is revoked, Spencer creates a new
**Granular Access Token** at npmjs.com/settings/s3w47m88/tokens with
*Bypass two-factor authentication = ON*, package read+write scoped to
`@the-portland-company/devnotes`. Swap the value into `.env` (gitignored) and
store a copy in the 1Password "Npmjs" item (id `jedgoqoluoaz3kvimxswikhqfu`).
The `bypass_2fa` flag is fixed at creation and cannot be flipped on an existing
token.

If `npm publish` ever returns `EOTP`, the token in `.env` lacks 2FA bypass
(wrong/expired token) — do NOT reach for npm recovery codes. Fix the token.

### Publish checklist
1. `npm run release:check` (typecheck + tests + pack dry-run).
2. Bump `version` in `package.json`.
3. `npm publish` (runs hands-off via the bypass token).
4. Commit the source + version bump locally; push only when asked.
