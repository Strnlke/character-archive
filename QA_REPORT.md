# Character Bookshelf v4.5.3 — Manuscript Workspace Expansion

December 13, 2026 • QA candidate • Base: complete v4.5.2 full release, ZIP integrity verified.

## Test summary

| Suite | Passed | Failed |
|---|---:|---:|
| Node regression | 65 | 0 |
| Manuscript expansion (isolated Chromium) | 43 | 0 |
| Timeline | 46 | 0 |
| Character profile | 21 | 0 |
| Character Tree | 26 | 0 |
| World Maps | 43 | 0 |
| Emergency recovery | 28 | 0 |
| Total | 272 | 0 |

All counts refer to actual harness assertions on disposable synthetic data. Browser suites reported no page errors. No production library, physical USB, native Windows folder picker, actual deployed website or offline executable tested. Normal navigation was blocked in this sandbox; scripts/styles were loaded into an isolated Chromium page, with simulated directory and file handles. The focused test uses a test-only Python SHA-256 bridge in the insecure test context, not in production. Actual Word document ZIP exports were parsed; Microsoft Word visual layout and real PDF printing have not been tested. Earlier tree/map tests exercise their own scope; no simultaneous windows claimed. Prior tests were rerun for this release; version-only assertions updated. Browser log includes all completed suites.

## Focused checks
- PASS: reader is default and existing annotations / mentions visible
- PASS: no draft or marking files created by viewing
- PASS: original chapter recognized with word count
- PASS: chapter marker is persisted separately
- PASS: chapter heading and word counts appear in reader
- PASS: green highlight persists exact text offsets
- PASS: highlight is visibly registered
- PASS: character mention decoration and saved highlight coexist
- PASS: second color independent
- PASS: color filtering keeps chapter and matching highlight
- PASS: read-only imported reference bytes unchanged
- PASS: existing passage annotation still saves independently
- PASS: Word export genuine DOCX with heading, shading and page breaks
- PASS: TXT export contains explicit highlight notation
- PASS: printable export preserves visual marking and heading
- PASS: Writing Desk opens independently of reader
- PASS: draft word count and unsaved state
- PASS: draft verified in separate recoverable JSON
- PASS: focus mode opens
- PASS: Escape closes focus mode
- PASS: draft TXT export exact
- PASS: draft Word export includes both lines
- PASS: switching to reader verifies unsaved draft first
- PASS: reopening loads saved draft
- PASS: markings relocate to unique unchanged paragraph and context
- PASS: ambiguous highlight stays review-needed rather than guessed
- PASS: explicit reattachment persists revised source
- PASS: failed marking write preserves last verified record and pending marking
- PASS: pending marking included in snapshot
- PASS: retry commits pending marking
- PASS: DOCX source loads via real importer and parser
- PASS: unmatched markings kept across DOCX replacement
- PASS: DOCX text can be highlighted
- PASS: removing a marking never removes source text
- PASS: failed handle lookup retains dirty draft
- PASS: recovery snapshot contains unsaved draft before handle lookup
- PASS: direct recovery includes new draft without original drive
- PASS: continue working loads recovered writing draft
- PASS: recovered copy does not pretend excluded reference exists
- PASS: normal writer ZIP includes draft and marking sidecars
- PASS: external draft conflict refuses overwrite
- PASS: mobile writing controls remain available
- PASS: no browser page errors

## Decisions, limitations and remaining acceptance

- Read-only Reader remains default. One separate plain-text Writing Desk per novel; explicit Save/Ctrl+S, verified save on navigation, no automatic periodic autosave. Drafts and annotations remain independent from the imported copy. The browser's unsaved RAM is not durable if it crashes. Back up real work.
- Marking tool supports DOCX/TXT, single paragraph at a time; PDF stays native, with existing notes report. Highlight placement on changed drafts is deliberately conservative. Markings are preserved even if not placed; no guessed match. Original reference formatting is NOT guaranteed in new reconstructed exports. Use the original source for exact formatting and images; new DOCX/TXT/printable HTML files are independent. No table of contents export. Existing margin-note PDF export remains separate.
- New files use existing verified write path, baseline checks and same-tab serialization. Test includes write failure before handle acquisition, failed marking write and retry, direct recovery with Continue working, external draft conflict, and normal writer ZIP contents. Failed first file creation may leave an empty file that requires recovery rather than overwrite. Concurrent external edits are not atomic; use one tab. RAM recovery still excludes imported reference copies and map source images.
- No automated migration. The previous version does not expose the two new sidecars; retain v4.5.2 and independent pre-update data backup for rollback. Do not run older versions against the only copy of new work. Multi-window and glass UI deferred. No Character Creator expansion.
- Chief QA acceptance: test on a disposable library, confirm Reader default, create/save/reopen Writing Desk draft, create and move markers, recolor/remove highlights, export DOCX and print-ready HTML, compare against source, test backup and recovery to a healthy destination. Test actual Edge, large realistic DOCX, physical USB, native printing, full backup/restore and offline release separately.
