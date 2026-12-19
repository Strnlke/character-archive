# Character Bookshelf v4.6 — QA Report

**Timeline Workspace & Adaptive Scaling | December 19, 2026 | Base: complete v4.5.11**

**Status: QA candidate — 97/97 automated Node checks passed. Browser acceptance outstanding.**

## Fresh verification

| Area | Result |
|---|---|
| Inherited Node regression tests | 73 passed (two version assertions updated) |
| New v4.6 Node tests | 24 passed |
| Total | 97 passed, 0 failed, 0 skipped |
| JavaScript and Python test syntax; local HTML asset references | Passed |
| Browser suite | Attempted; Chromium executable missing; zero checks completed |

New tests run production scripts in a VM with synthetic data, simulated DOM and file handles. Cases include multi-precision dates, year/month/day and story-day filters, leap years, overnight carryovers, calendar marking, single prefilled Add Event, optional metadata preservation, legacy event editing, save/readback, Undo, pending recovery/retry, filtered order, graph and hourly projections, adaptive width/zoom calculation, and unchanged bookshelf CSS constraints. The first focused run exposed three test-harness DOM fidelity problems; corrected the harness and reran successfully. No real library files were used. The new browser suite has real viewport assertions but could not launch Chromium because /usr/lib/chromium/chromium was not present. Browser behavior is not established by the VM tests.

## Chief QA acceptance checklist — not yet run

Use a disposable copy of a writer library. Back up the original first.

1. Confirm the footer shows v4.6 and the bookshelf looks like v4.5.11, including on a wide monitor.
2. Open a novel's Timeline. Verify Standard defaults to All years. Switch year, month, exact day, numbered story day and character filters.
3. Turn Month Calendar on and off. Create a month-only June 2042 event; it should appear in Unspecified day, with no fabricated day marker. Create a June 12 event and an overnight May 31 event; verify the correct markers and continuation.
4. Switch between List, Hourly and Chronology Map. Check selected date, event editing, unscheduled appendix, lanes, interval, zoom, pan, SVG export and full-screen enter/exit. Hourly must require an exact day.
5. Scroll a long timeline and check that the single Add Event button stays accessible without covering essential controls. Confirm year/month/day/story-day prefill.
6. Resize from laptop width to 2560 or 3440 pixels and back; verify the tree and timeline use available space at normal zoom, retain names and positions, and do not lose events. On a narrow window verify horizontal canvas scrolling and calendar stacking. Check the existing map workspace and text pages.
7. Save, close, reopen, test Undo, and test verified save/recovery on a disposable USB copy. Verify old fields and files remain intact. Test normal character editing and series timeline labels.
8. If rolling back, restore the pre-update library backup. Do not edit v4.6 month-only records in v4.5.11 or earlier.

## Scope and limitations

No multi-window, docking, OS snapping, glass redesign or live changes. No new dependencies or required schema migration; optional month precision uses the existing version-1 timeline format. Maps retain their existing responsive behavior. Actual desktop/mobile layout, live browser, physical USB, full standalone and live deployment remain unverified. Historical QA is documented in RELEASE_HISTORY.md and the v4.5.11 project knowledge; do not count historical browser results as new checks.

To reproduce Node results: `node --test tests/*.test.mjs`.
To attempt browser tests with a working Chromium: `python tests/browser-v452-timeline.py` (set CHROMIUM_PATH if required).
Raw automated results are included in tests/QA_NODE_RESULTS.txt and tests/QA_BROWSER_RESULTS.txt.
