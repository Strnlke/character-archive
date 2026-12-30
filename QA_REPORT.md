# Character Bookshelf v4.8.5 QA Report
**December 29, 2026 | Package A | Private QA candidate**

## Results
**307/307 automated Node checks passed** (297 retained, 10 new). Existing version assertions updated only. New automated checks exercise locked asset list filtering, pagination, no-save locate, per-asset unlock/undo, stale map isolation, 9 x 18 bay consistency, live proportional sizing, explicit free sizing, reset, rotated corners and duplication. All JS/MJS parse, HTML entrypoint IDs are unique; local script/style paths resolve and release overlay is verified.

## Scope
Quiet, compact map scrollbars; locked asset browser in Lock options; matching bay placement; live proportional resize/reset. Blank Lot points remain freely editable. Existing maps, saved dimensions, font files, data/recovery format and global navigation are unchanged. Package B road changes are not included.

## Limits
Real browser acceptance attempted; Chromium executable is missing (exit 127). New Playwright fixture is syntax-checked, not executed end-to-end. Actual small-screen appearance, pointer behavior, exports and physical removable-drive acceptance require desktop testing. No commercial clearance: outstanding nested JSZip notices and other audit items are not resolved by Package A.

## Smoke test
1. Back up writer folder and retain complete v4.8.4. Overlay the update-only archive on complete 4.8.4, reload, confirm 4.8.5.
2. On Babynovo, inspect the rail at normal window height and fullscreen; every icon must remain accessible.
3. On a disposable map, search/filter locked objects, locate (still locked), unlock one, undo/redo, test bulk actions and reopen.
4. Place a standard parking space (9 x 18), scale to 50%, duplicate, corner-resize, turn off Keep proportions, edit one dimension, reset; verify Undo and saved persistence. Check marked lots and morphable blank Lots.
5. Test old maps, fonts and export. Wait for Saved before unplugging a drive. Test before trusting production data.
