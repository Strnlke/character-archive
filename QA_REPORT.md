# Character Bookshelf v4.6.3 — QA Candidate
December 19, 2026. Base: complete v4.6.2.

## Results
- 124 automated checks passed; 0 failures, 0 skips (115 inherited, 9 new). See tests/QA_NODE_RESULTS.txt.
- Production scripts parse, unique HTML IDs and local asset paths verified. Full and update-only archives undergo CRC and overlay verification.
- Browser: attempted production Timeline suite; Chromium binary missing, zero browser checks completed. See tests/QA_BROWSER_RESULTS.txt.
- Actual display, physical USB, touch/stylus, live browser interaction and production deployment are not certified.

## New checks
Preference validation; writer/library-local pin storage, reference-only data and reorder; malformed export references; saved-timestamp recent filters; qualified catalog IDs and empty Writing Desk entries; explicit export confirmation and changed-target guard; event details and centered Edit modal; map duplicate deep independence; settings, fixed geometry, manuscript order and loading-cover markers. Existing persistence, timeline, recovery, import, series, map and manuscript checks retained.

## Chief QA acceptance
1. Backup writer library, install update-only over v4.6.2, refresh, confirm v4.6.3.
2. Compare Standard and Expanded on 16:9 and ultrawide. Verify actual book/spine proportions, stacked character sections, compact short fields, tree canvas and connections.
3. Select a populated timeline event: date, time, duration, characters and full notes. Edit must open centered modal, not replace details. Test cancel/save/Undo and optional panel. Floating Add Event remains.
4. Check settings navigation, header gap, scoped reset, retained startup writer, new preferences, relocated topbar actions, About and signature Save JPEG.
5. Pin different item types, reorder/remove, test recent scope/types/count; reload, then switch writers and verify pins do not follow. Export pin must not download automatically; inspect chosen target and export only deliberately.
6. Open World Maps repeatedly (including slow first load); verify no white flash. Duplicate an image-based annotated map, compare objects/stickers, edit/delete copy on a disposable library, check original intact and reopen both. Check other-owner Copy still works.
7. Confirm Chapter Manager appears before Manuscript Notes, reader options and Writing Desk defaults. Review existing series and backup/restore workflows.

## Compatibility and limitations
No forced file-schema migration. Device-local options and pins are not part of portable writer backups; saved timestamps are used for recents, so undated legacy records can be pinned but may not appear in Recent. Export pins include categories with existing sub-options, not every individual export flag. Map duplicate preserves family identity but gets independent map/object IDs and image. Actual visual flash reduction remains unverified. Multi-window and combined Manuscript/Writing Desk deferred. No live writer data changed.
