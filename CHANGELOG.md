# Changelog

## 0.8.0

DevNotes now has a charter (`CHARTER.md`): it is an overlay on top of an app, never part of it. This version makes the package follow it and adds a check that host apps follow it too.

### Upgrade notes

1. Delete any DevNotes page, route, tab or menu link from your app.
2. Remove `DevNotesTaskList`, `DevNotesMenu` and `DevNotesTaskListModal` from your pages. The task list is now in the launcher's panel.
3. Mount `<DevNotesButton />` once, at the application root, and remove its `position` prop.
4. If you copied Snap Shoot Share upload code into your app, replace it with `createSnapShootShareUploadHandler`.
5. Run `npx devnotes-setup` to add the `devnotes:check` script and the `AGENTS.md` note, then put `devnotes-check` in your build. Setup does not change existing files other than those two additions.

### Changed

- The launcher always starts in the lower left. `position` still compiles, but it is ignored and warns in development.
- Clicking the launcher opens a panel with Report, Tasks, About and Settings instead of a dropdown menu. While placing a marker, clicking it still cancels.
- `onSettings` adds a "More settings" button to the Settings tab. It no longer replaces the built-in settings.
- `styles.css` only affects DevNotes elements. If your app was relying on utility classes from it, add them to your own styles.
- DevNotes uses its own font, text size and colors instead of copying them from the page.
- The capabilities response reports `attachments: false` when the upload handler has no credential. It also gains `attachmentStorage` and `appLinkManagedBy`.
- Every project offers the four report kinds in the charter: Bug, Revision Request, Feature Request and General Feedback. Existing types and reports are unchanged. New projects no longer start with UI Issue and Performance.
- Query parameter values that look like secrets are saved as `REDACTED`, in `page_url` and in recorded user story steps too. This also covers harmless ones with the same names, such as a coupon `code`.
- `normalizePageUrl` does the same.
- `devnotes-setup` generates `DevNotesRoot.tsx` and `DevNotesMount.tsx` instead of `DevNotesWrapper.tsx`. The generated endpoint refuses everyone until you write its authorization check.

### Added

- Drag handle on the launcher, for mouse, touch and arrow keys. Each browser remembers the position, and Settings can reset it.
- `config.app`: your app's name and addresses, shown in About and saved with each report.
- Reports save the full page address (`capture_context.url`) and the screen size (`capture_context.screen`).
- `createSnapShootShareUploadHandler` in the `/next`, `/express` and `/deno` entries.
- `devnotes-check`, which fails a build when DevNotes is installed in a way the charter forbids.

### Fixed

- Links to screenshots and recordings are now saved with the report. Before, a new report lost them.
- The Express handler accepts file uploads. Before, it dropped the file.
- DevNotes no longer appears when the host page is printed.
- `openReportId` opens the report even when "Show Tasks Always" is off.

### Security

- The server no longer sends the last four characters of the Forge credential to the browser.

### Deprecated

- `tokenLast4` on `DevNotesAppLinkStatus`. It is now optional and never set.
- `DevNotesTaskList` and `DevNotesMenu`. Both still work.
