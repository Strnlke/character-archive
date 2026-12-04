# Character Bookshelf v4.3.2 — Shape Drag Placement Hotfix

**November 29, 2026 | QA candidate | Base: v4.3.1**

## Change and verification
- Map tools: click at preset size or drag a live SVG outline from corner to corner; release commits exactly one object. Shift constrains equal width and height. Escape or pointer cancellation discards the preview and restores the original dimension fields. Repeat placement retains the last size; default returns to navigation.
- The four-screen-pixel drag threshold preserves ordinary click placement. Width/height round to whole map units and obey existing limits. The preview is temporary and is not included in saved maps or exports. Geometry is committed through the existing validation, Undo, and save path.
- No change to saved-map schema, geographic generation, road renderer, building templates, or legacy pencil/text/stamp tools. Version/cache-busting references and tutorial updated. v4.3.1 remains the rollback baseline.

## Test results
- JavaScript syntax checks passed for the editor and main app. 54/54 Node checks passed; the release-version assertions in three existing tests were updated to v4.3.2. No existing behavioral checks removed.
- 37/37 in-memory Chromium browser checks passed, including 24 existing and 13 focused checks. See tests/QA_BROWSER_RESULTS.txt for the exact check names and tests/browser-v432.py for the harness. No page-level errors.
- New checks: live preview and fields without saved object; rectangle geometry and single commit; Shift ellipse; reverse drag; exact preset click; stored landmass outline preserved; island cluster size; building repeat; repeated click; Escape; pointer cancellation; Undo/Redo; SVG excludes preview.
- Regression checks include custom boundaries, roads, building editing, calibration, SVG/PNG export, map switching and emergency recovery. Existing 1,080-object render-only stress fixture passed; not a real-device benchmark.

## Limitations and acceptance
Browser harness loads scripts into an isolated Chromium page with simulated folder handles and a deterministic hash substitute if WebCrypto is unavailable. This is not a test of live GitHub Pages, actual USB permissions, touch/mobile, the integrated Bookshelf iframe, full writer backup/restore, PDF printing, or the separate standalone executable. No physical hardware acceptance was performed. Actual drag ergonomics remain subject to Chief QA feedback. No new geographical or town design changes were attempted.

Back up the writer library. Keep the complete v4.3.1 ZIP. Deploy all v4.3.2 files, hard-refresh, check the footer, and test click/drag, Shift, Escape, Repeat placement, save/reopen and Undo on a disposable map before using real work. Roll back code to v4.3.1 if needed; the map schema has not changed.
