# Character Bookshelf v4.4 — Character Tree Expansion — QA report

**December 3, 2026 | QA candidate | Base: v4.3.2**

## Results
- Node: 65/65 passing checks (54 existing plus 11 focused tree checks). Existing version assertions updated. New checks cover shared family derivation, missing/conflicting parentage, group projection, label placement, detour routing, and synthetic graphs of 10, 50, 100, 250 and 500 characters.
- Character Tree: 26/26 isolated Chromium checks, including actual drag to partner junction, confirmation/cancellation, simulated relationship and tree metadata writes/readback, branch rendering, group creation/collapse/reopen, external links, finder, zoom, fit, minimap toggle, full-screen exit, custom title/color, move expanded/collapsed group, pan, dissolve and export SVG data. 500-character/499-edge render-only DOM fixture passed.
- World Maps: 43/43 isolated Chromium checks, including previous 37 checks and six additional point-draft checks. Road Undo/Redo, no saved object removed on empty draft, Redo reset, map save/reopen, recovery export, and drag placement covered. Existing 1,080-object render-only fixture passed.
- No page errors reported in the final runs. These are checks within harnesses, not a complete production acceptance suite. The map harness uses a deterministic hash substitute if WebCrypto is unavailable; tree harness uses in-memory file handles and a UUID substitute if needed.

## Scope and limits
The graph and groups are a visual layer. Explicit parent relationships remain in original character JSON. New group metadata/negative positions are not understood visually by older releases. Preserve the pre-update library for safe rollback. No map schema change. Routing and label collision handling are best-effort; routing search is capped at 250 visible nodes / 750 edges. Labels with no safe space may be omitted on canvas, but remain in Edit connections. Group membership is exclusive; no nested groups. Tree exports include all characters rather than a collapsed group snapshot, and do not include group containers. Zoom 8–200%; Fit all is limited by that range. Real-device performance is not inferred from synthetic renders.

Not tested: physical USB or real permission prompts, live GitHub Pages, integrated Bookshelf/World Maps host end-to-end, real mobile/touch, standalone executable, full writer backup/restore or PDF printing. The favicon is present in HTML as a local SVG; live browser-tab cache behavior is unverified. No new work on terrain realism or town tools apart from point-draft Undo. No deployment performed.

## Acceptance
Back up the library, retain the v4.3.2 ZIP, deploy all files, hard-refresh, and test with disposable novels/maps. Test shared parentage with one already linked parent, cancellation, conflicting relationship, group move/collapse and saved layout after reopening. Test an expanded cast with your own hardware, compare an export, test road-point Undo, and verify backup/restore before trusting production work. For rollback use a separate pre-v4.4 library backup; do not overwrite newer work. Exact browser check names in tests/QA_BROWSER_RESULTS.txt; harness source and Node tests included.
