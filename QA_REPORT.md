# Character Bookshelf v4.5 — Character Profile Expansion — QA report

**December 6, 2026 | QA candidate | Base: v4.4**

## Scope
- Add optional **Year born** and **Year died** to Basic Information for both existing and new profiles, directly below Full name and Age / ages. The fields are text, supporting approximate dates, BCE and fictional calendars. Blank means not specified; no inferred living status, age-at-death calculation, date validation or timeline events. Existing Age / Ages, development prompts, notes and relationships remain independent.
- Character Tree displays the supplied lifespan in place of the Open profile caption (the name remains the profile button). A single supplied year reads Born or Died; neither supplied leaves the original caption. Long captions are shortened visually, with full text in the on-screen tooltip and full profile exports. Tree export includes lifespan when provided. Groups, workspace, positions and relationship routing are unchanged.
- Search labels, reviewed JSON import fields, revision comparison and PDF/DOCX profile export field models include the two new properties (`basic.yearBorn`, `basic.yearDied`). Generic disk serialization, series copy and backup mechanisms remain unchanged. No schema bump or bulk migration. Legacy profiles are unchanged on open; only edits write fields.
- Multi-window functionality remains a separate future release, as do additional profile improvements, terrain refinement and permanent branding.

## Results
- Node: 65/65 existing automated regression checks. Three version-specific test files updated to expect v4.5. No test assertions otherwise removed or weakened.
- Profile: 21/21 isolated Chromium checks. Includes legacy profile opening without writes, blank defaults for new records, verified simulated save/readback, age and legacy data retention, revision snapshot, reopen, friendly search labels, profile export model, actual DOCX ZIP contents, import normalization/review, lifespan display/tree SVG, fictional year, Undo, clearing a field, narrow 390px viewport visibility and absence of page errors.
- Character Tree: 26/26 existing browser regression checks rerun; 500-character/499-edge render-only fixture passed.
- World Maps: 43/43 existing browser regression checks rerun; 1,080-object render-only fixture passed. Map engine code is unchanged.

## Limits and acceptance
The browser harnesses load the real HTML, CSS and application scripts in isolated Chromium with simulated file handles. The map harness may substitute hashing when WebCrypto is unavailable. The profile suite does not cover actual USB permissions/disconnection, actual PDF printing, full import commit or revision restore, full writer backup/restore, real mobile/touch, live GitHub Pages, integrated host workflows, or the standalone executable. Shared field/model integration was checked; not every downstream export or save flow was independently exercised. No deployment performed. Back up your actual library, keep v4.4, deploy all files, hard-refresh, verify v4.5 footer, and test with a disposable character before editing real profiles. v4.4 does not display the new fields, so preserve the updated library separately before rolling back. See tests/QA_NODE_RESULTS.txt and tests/QA_BROWSER_RESULTS.txt for detailed logs.
