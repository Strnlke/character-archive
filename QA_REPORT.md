# Character Bookshelf v4.5.2 — QA report

December 10, 2026 | QA candidate | Base: v4.5.1 (verified user-uploaded full ZIP)

## Results

| Suite | Passed | Scope |
|---|---:|---|
| Node regression | 65/65 | Existing tests with release-version assertions updated |
| Timeline | 46/46 | Actual application HTML/CSS/JS in isolated Chromium, simulated file handles |
| Character profiles | 21/21 | Existing browser harness |
| Character Tree | 26/26 | Existing browser harness |
| World Maps | 43/43 | Existing browser harness |
| Emergency recovery | 28/28 | Existing browser harness |
| Total | 229/229 | Checks, not physical-device certification |

All completed harnesses reported no browser page errors. Node and Timeline reran after final timeline UI adjustments; the four legacy browser suites ran before those final timeline-only changes. The production-site URL could not be loaded in this sandbox (ERR_BLOCKED_BY_ADMINISTRATOR); isolated harnesses injected the actual release scripts and used synthetic storage. No real user library was read or written. Complete test logs and reproducible scripts are bundled in `tests/`.

## Focused coverage

- Standard default and unchanged existing list; no file writes on view switch or export; legacy data and unknown event metadata retained; old freeform date not automatically parsed.
- Chronological/sequential graph and unplaced events; valid standalone SVG exports; day navigation for Gregorian dates and numbered story days; optional character lanes and collapse; character filters; 24-hour scale; interval and zoom changes; overlapping events; overnight continuation; unplaced quick list; in-app full screen and Escape.
- Event creation, edit, timing persistence on reload, Undo, validated end times, calendar-year mismatch, color, shared records; unchanged hidden/disabled precision fields in Character Creator; verified save retry after simulated write failure; failed tracked write retains pending bytes. 500-event graph render-only fixture, no disk writes.

## Limitations and compatibility

No schema migration; optional `timing` metadata within the existing timeline JSON version. **Older releases may strip timing on save. Do not edit a library with new timing metadata using an older version.** Back up before upgrading, and keep a separate v4.5.1 rollback library. Explicit days/times are required to place an event on the grid; existing freeform strings are retained, not guessed. Point events use a minimum display height. Exact dates use Gregorian years 0001–9999; numbered story days are 1–999999. End times are optional; durations shorter than 24 hours can span midnight. Graph/hourly visual export is SVG, not PNG/PDF or a library backup. Expanded character tracks are views of the same events. Full screen is in-app, not a separate window. Emergency recovery copy/verification and limits unchanged. A failed write after file-handle resolution was tested; failure before handle lookup, external conflict during timeline editing, physical USB failures, real Edge permissions, live deployment, real mobile, full backup/restore, full-capacity recovery, large hourly stress and standalone executable remain unverified. No promise of cross-window concurrent edits (v4.7).

## Chief QA acceptance

1. Back up your real library on healthy storage. Keep v4.5.1 and the pre-update data copy. Deploy the complete package to the app files, not writer data. Hard-refresh Edge and confirm the v4.5.2 footer.
2. Use a disposable novel with legacy events. Open Timeline: confirm Standard is selected. Open Graph and test both spacing modes, filter, zoom and SVG export.
3. Open Hourly: verify a single shared view. Add optional precise timing to an event; add a second overlapping event and one overnight. Expand and collapse character timelines; check exact event times, day navigation, intervals, full-screen and export.
4. Return to Standard, reopen the same event, change timing, use Undo, reopen or refresh and confirm the data persists. Verify the Character Creator's existing timeline remains unchanged. Only after testing on a disposable library, consider using the upgrade on your real library.

Actual prior-release recovery workflow is retained. No changes to manuscript, tree, maps, profile layout or multi-window behavior beyond version references and additive shared timeline metadata.
