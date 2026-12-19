# Character Bookshelf v4.6.2 — QA Candidate
December 19, 2026. Base: verified v4.6.1.

## Results
- 115 automated checks passed; 0 failures, 0 skips (107 inherited, 8 added). See tests/QA_NODE_RESULTS.txt.
- Production JavaScript parses; HTML IDs unique and local asset references resolve.
- Browser: attempted production Timeline suite; Chromium executable missing, zero checks completed. See tests/QA_BROWSER_RESULTS.txt.
- Actual display, touch/stylus, live Edge, physical USB and production deployment are not certified.

## New checks
Role independence/unlink cleanup; series note edit and export isolation; verified metadata persistence/reload and failed write preservation; qualified shared event/character IDs and explicit date filters; graph/hourly context without mutation; scoped writer startup; JPEG title, author and normalized ink; synthetic shared list/calendar rendering.
Existing profile/tree/manuscript/timeline/import/recovery tests remain.

## Chief QA acceptance
1. Make a separate complete library backup before applying update-only over v4.6.1. Confirm v4.6.2 in footer.
2. Compare 16:9 and ultrawide. Check bookshelf covers/spines, gallery proportions, expanded character sections, canvas and side relationship panel. Toggle Standard and resize.
3. Check List calendar and preview, Add/Edit dialog in the right pane, save/cancel and Undo. Standard dialog centered.
4. Check each Settings submenu, Back, startup modes after selecting folder, switch writer, transfer shortcuts, storage and preferences.
5. In About, seven clicks; test signed portrait page and Save JPEG, Clear, Next, close/reopen. No ink stored in library.
6. Series: link books, set prequel/companion/custom + target; reorder, unlink test book, verify notes and unrelated roles retained. Add/edit/delete note and verify reload. Copy character into a different book.
7. Compare source timelines to shared list, calendar, filters, Hourly and Chronology Map. Same-day events across books appear separately. Story day selection requires one book, month-only remains unplaced on days; opening source record never duplicates it.
8. Export a single book and full writer backup; verify single book excludes series notes/other book relationships, full writer preserves them. Test on disposable copy.
9. Verify existing manuscript, writing desk, maps, profile, recovery/backup behavior.

Compatibility: additive optional roles/notes in version-1 series file. Older builds may discard these fields when saving; keep the earlier app and pre-update data backup. No new multi-window editing or combined Manuscript/Writing Desk. No live data has been changed.
