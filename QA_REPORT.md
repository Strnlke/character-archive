# Character Bookshelf v4.6.4 - QA Candidate
December 19, 2026. Base: complete v4.6.3.

## Results
- 135 automated checks passed, 0 failures, 0 skips (124 inherited, 11 added). See tests/QA_NODE_RESULTS.txt.
- Production JavaScript syntax, HTML IDs, local assets and release overlay checked.
- Browser acceptance attempted: Chromium's executable is missing, zero browser checks completed. See tests/QA_BROWSER_RESULTS.txt and tests/browser-v464-navigation.py.
- Actual browser rendering, drag/drop, file picker/download interactions, embedded map toolbar and physical USB devices are NOT certified.

## Added automated checks
Workspace reference validation and existing reader/desk pin compatibility; complete empty-novel workspace catalog; drag ordering via shared IDs with stale-writer guard; global and per-novel landing preferences including last workspace and isolation; direct pins bypass landing preferences; failed flush/changed writer blocks navigation; map owner scoping and failed map close blocks pin navigation; enabled existing action dispatch and responsive action count; compact pin button structure; toolbar/CSS/Settings markup; embedded map loading/dirty guard and selected-map refresh.

## Chief QA acceptance
1. Make a full independent library backup. Apply update-only to v4.6.3, refresh, check footer v4.6.4.
2. Check compact pins, 13 px toggle icons, one Manage pins control and original proportions. Drag several pins in both directions, wrap rows, verify exact dropdown order after reload. Test disabled/missing pins and move-up/down alternative. Confirm pin changes do not change content Undo.
3. Pin Timeline for one novel, Writing Desk for another and a character. Open each from another workspace. Check optional toolbar pins toggle, no dropdown on bookshelf, legacy pins and writer isolation. Export pins must require deliberate export.
4. Set global landing, per-novel override and Last opened workspace. Test manually opening book, including empty reader/desk/maps. Check direct pins bypass preference; refresh retains existing workspace. Verify failed saves block switches.
5. Inspect at 16:9, ultrawide and narrow widths. Check contextual toolbar action labels, disabled states, More and Workspace menu. Open each original dialog/file picker; check series note Edit/Delete, canvas filters, Timeline graph fullscreen export and Add Event. No content controls should disappear.
6. Open World Maps, test Back, New, Duplicate, Export, map Undo and Refresh. Verify dirty map/open tool/dialog blocks switching; finish or cancel and retry. Confirm drawing tools remain context-local and original map remains unchanged.
7. Test existing recovery, backup, manuscript, series and profile workflows on disposable library.

## Compatibility
No forced data-schema migration. The original pin storage key is retained. Added workspace references and local landing options are preferences only; prior versions may not display the new workspace pin type. Existing pin limit applies to bookshelf strip; dropdown lists all pins in the same order. Local storage is not included in portable backups, and no new export format is introduced. Core write handlers are reused. Save full backup and keep v4.6.3 before upgrading. No combined Manuscript/Writing Desk or multi-window change.
