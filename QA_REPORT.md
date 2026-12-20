# Character Bookshelf v4.7.3 — QA Report

December 20, 2026 | Base: v4.7.2 | QA candidate; not deployed

## Results

- 211 Node checks passed (196 inherited; 15 added), 0 failed.
- All root JavaScript and module files passed Node syntax checks.
- Browser acceptance attempted: zero checks completed because Chromium executable is missing. The new browser fixture reproduces the idle bookshelf disconnection, dismissal, navigation and reconnect, but execution remains pending.
- Real USB removal and Windows/Edge permission restoration must be verified on a disposable library.

## Regression addressed

A disconnected flash drive left cached books and a misleading Library ready status. Selecting a novel displayed a generic failure rather than the existing recovery prompt. v4.7.3 independently reads the required manifest, latches an unavailable-storage incident, opens the recovery dialog, and prevents normal navigation from silently clearing the warning.

## Dedicated checks

Idle health check (no writes/permission requests); idle disconnect and retained RAM; no duplicate/reset prompt; optional missing file with healthy root; failed byte read; denied permission; malformed manifest; hidden tab and focus behavior; coalesced/stale probes; bounded hung read; dismissal plus navigation/change-folder guard; explicit retry failure/success; novel-open error path; blocked original write/pending bytes; real refresh with verified manifest retry.

## Manual release gate

1. Back up the actual library, but test only using a disposable copy. Open the bookshelf and remove the test drive. Expect the prompt within a few seconds for an immediate filesystem error; a hanging probe can take longer.
2. Verify the toolbar warns and a dismissed warning reappears on navigation/refresh.
3. Reconnect, retry original, verify known content. Then test independent recovery to a distinct drive with unsaved editor changes and inspect written files.
4. Confirm normal navigation/layout and verified writer setup remain unchanged.

## Limits

No physical USB or live browser testing was completed. Browser throttling may delay background detection until the tab is visible/focused. Permission loss, invalid or inaccessible manifest and I/O timeout are all unavailable-storage conditions. RAM recovery excludes imported source manuscripts and map background images, can be partial, and does not replace a full backup. No deployment was performed.
