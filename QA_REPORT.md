# Character Bookshelf v4.6.6 - Portable Writer Setup
Hotfix QA candidate, December 20, 2026. Base: complete v4.6.5.

## Results
- 164 automated checks passed, zero failures/skips (147 inherited, 17 new).
- Simulated original-browser migration, disk-only second-browser reload, group and pin ordering, writer copy/restore, settings, empty-file avoidance, legacy conflict merge, failure, read-back mismatch, external mutation, invalid file, capacity, serialized saves, backup and RAM recovery integration.
- Production JS, HTML IDs and local assets, full ZIP and exact update-only overlay checked.
- Browser acceptance: attempted, Chromium binary missing. Zero browser tests completed. Real USB and browser-managed filesystem interactions have not been verified. See tests/QA_NODE_RESULTS.txt and tests/QA_BROWSER_RESULTS.txt.

## Migration instructions (original computer first)
1. Make an independent full library backup. Install the update over v4.6.5. Refresh and verify footer v4.6.6.
2. On the original computer, use the same browser profile and site origin containing the old pins. Connect the same flash drive, select the writer. If no portable setup file exists, previous meaningful browser setup is automatically migrated. Old browser records are retained.
3. Open Manage pins. Verify saved status, exact original pin order, group membership and workspace settings. Confirm the writer folder contains character-bookshelf-writer-setup.json.
4. If the writer already has a setup, Manage pins offers Import previous setup. Existing pins/groups/order win; missing previous references append. Check Also restore previous workspace preferences if desired. Confirm save prior to moving the drive.
5. Close the app and safely eject the USB. On the second computer, open v4.6.6, select the same library and writer. Verify the same pin order, groups, settings, direct workspace shortcuts and per-novel landing. Add a pin on the second computer, then verify it on the first.
6. In a disposable copy only: test failed writes, conflicting external file, recovery refresh, removing all pins, separate writers, writer ZIP backup/restore and full backup. No concurrent editing guarantee; single instance remains required.
7. Do not erase old browser data until migration is confirmed. If legacy pins are missing from the original browser, this build cannot reconstruct them from the original USB because previous versions did not save them there.

## Scope and decisions
Writer-level setup includes all pins/group data, Quick Access options, workspace/landing options, calendar/interval, bookshelf view. Font sizes, adaptive layout, default writer/startup route, reader position, backup reminders and session expansion remain device-specific. First-run empty setup is not created by browsing alone. Existing target data is authoritative; legacy import never overwrites existing pin order/group memberships. File version 1; no story schema migration. Actual USB test remains outstanding. Not deployed.
