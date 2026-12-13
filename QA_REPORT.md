# QA Report — v4.5.7 Character Tree PNG Quality Hotfix

Date: December 13, 2026. Base v4.5.6 archive integrity verified. Release status: QA candidate.

## v4.5.7 — Character Tree PNG Quality Hotfix (QA candidate)

**December 13, 2026 | Base: complete v4.5.6 release.** Chief QA reported poor PNG quality but approved Character Tree PDF. PNG alone now uses a separate vector-to-raster presentation path: crop unused outer margins, retain the original relative card positions and routing, keep names/roles within cards, and wrap the complete relationship list into up to three columns. Render at up to 3x intrinsic vector resolution, limited to 8,192 pixels per side and 24 million pixels total. Oversized diagrams can still be reduced; the download toast reports dimensions and warns when below 1x. Very long card text is abbreviated (names use up to two lines); relationship entries wrap. All characters, including collapsed group members, remain included. As before, this is an expanded schematic rather than a screenshot; portraits, group frames and UI chrome are not added. No new dependencies, schema changes, or library writes beyond the existing pre-export flush. Existing PDF source and raster functions are unchanged.

**QA:** 157 passing checks freshly executed (65 Node, 18 PNG-specific, 26 Character Tree, 21 profiles, 27 existing PDF/UI). Disposable Chromium harness; the tested PNG changed from 2680 x 2010 to 3108 x 1992 with less dead space and three-column legend. A fixture with distant nodes also generated a bounded PNG. The PDF from the same fixture was byte-for-byte identical to the legacy PDF path. Prior visual version assertions were updated only for the app version; unchanged map resource versions remain at 4.5.6. Other browser suites were not rerun. Actual reported PNG was not provided, so acceptance of the user's real tree remains outstanding; no live Edge, physical USB or standalone testing claimed. Retain v4.5.6 and back up before deployment.

**Roadmap:** v4.6 Multi-Window Workspace (synchronization, safe saves and recovery); v4.7 two-workspace Docking and adaptive Ultrawide support (constrain text-heavy layouts; expand canvas-based workspaces); v4.8 tentative Glass UI. These are planning only.

## Freshly executed tests

| Suite | Passed | Exit |
|---|---:|---:|
| Node regression | 65 | 0 |
| PNG-focused Chromium | 18 | 0 |
| Character Tree Chromium | 26 | 0 |
| Character profile Chromium | 21 | 0 |
| Existing PDF/UI Chromium | 27 | 0 |
| Total | 157 | |

The full PNG-focused check list is included in tests/QA_BROWSER_RESULTS.txt. All completed browser suites reported no page errors. The earlier v4.5.6 map timeout is not resolved or counted here. No full regression rerun, actual user PNG inspection, live deployment, physical storage, standalone executable or maximum-scale real-library acceptance. The PNG button was exercised with real browser downloads. Test fixtures are synthetic and contain no writer data.

## Chief QA acceptance

Back up the library. Apply GitHub Update Only to complete v4.5.6. Hard-refresh. Export the tree to PNG; inspect at fit-to-window and 100% zoom. Check names, lifespans, routes, legend, collapsed members and all offscreen cards. Compare PDF against v4.5.6 if desired. Verify original positions and group state remain unchanged. If quality is still insufficient, provide the exported PNG and approximate character count. Keep v4.5.6 for rollback.
