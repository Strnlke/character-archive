# Character Bookshelf v4.8.1 QA report

**December 28, 2026 | Release candidate | v4.8 baseline**

- **Automated tests:** 258/258 passed; no failed or skipped tests.
- **Static checks:** All root JS/MJS parsed. HTML IDs unique (index: 625; World Maps: 220; tutorial: 18).
- **Navigation:** navigation-v464.js and navigation-v464.css unchanged byte-for-byte; only version/cache labels and map-host keyboard delegation modified.
- **Data:** No library/working manuscript data packed. Existing storage logic retained; additive map opacity and typography, no schema migration.

## Verified in automated state/geometry tests
- Direct road midpoint drag follows the requested point, with fixed endpoints and single undo; legacy automatic smoothing converts to manual geometry only when edited.
- Stamp/building corner transforms preserve the fixed opposite corner and proportions; pointer cancellation restores object state.
- Repeated live scale values update selected object; commit adds one checkpoint. Cancelled road rotation restores existing geometry.
- Inline text, style/opacity changes and text cancellation preserve history and reject stale map edits.
- Both distinct house variants exist in visual galleries. Key routing handles established shortcuts without swallowing typed text.
- Existing regression suite remains passing, including persistence, map sources, portable settings and manuscript Find.

## Desktop acceptance still required
Chromium launch was attempted but its executable target was missing; browser tests could not run. The Playwright fixture tests road drag, undo/redo, galleries, corner resize, slider and inline text. No claim of live browser QA is made. Visual polish, native color picker, large map interaction performance, and real Edge/Chrome behavior require user QC.

## Safe deployment
Back up the writer folder and v4.8. Overlay the update-only ZIP on complete v4.8; confirm 4.8.1 after refresh. Test on a disposable map: B + two points + Enter + drag midpoint; Z, F, house variants, corner drag, scale/rotation/opacity slider, copy/paste and undo; D and inline label; test changing tools from parent toolbar. Wait for verified Saved and reopen. Do not remove the drive while any edit is in progress. No live GitHub deployment performed.
