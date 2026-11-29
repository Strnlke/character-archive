# Character Bookshelf v4.3 — QA report

**Release candidate:** World Maps Expansion | November 29, 2026 | Base v4.2.8

## Results and method

- **51/51 Node automated tests passed.** 36 retained tests (version assertions updated; legacy index assertion retained) plus 15 new geometry/model cases. Covers generator determinism/variation, roughness/island counts, legacy/expanded validation, closed geometry, smooth paths, snapping/length, duplicate/combine/import/recovery, building templates and point limits. Run `node --test tests/*.test.mjs`. Output: `tests/QA_NODE_RESULTS.txt`.
- **17/17 isolated Chromium browser-harness checks passed.** Actual editor HTML/CSS and JavaScript loaded into an in-memory document; direct URL/file navigation was blocked by environment policy. ES module imports were stripped only for the harness (not production files); Chromium's WebCrypto digest was substituted with a deterministic test digest when unavailable in the in-memory context. Simulated folder/file handles, no actual local filesystem permissions; not a security validation or live deployment. `python tests/browser-v43.py` requires Python Playwright and Chromium (`CHROMIUM_PATH` optional). Output: `tests/QA_BROWSER_RESULTS.txt`.
- Original v4.2.8 validator was separately run against an untouched schema-1 map and a generated schema-2 map: it accepted schema 1 and explicitly rejected schema 2. No production writing data was used.

## Interactive scenarios passed

1. Startup and blank map creation (schema 1).
2. Different placed generated landmasses; persisted schema 2.
3. Point-drawn closed boundary.
4. Freehand closed water boundary.
5. Road intersection masking across intervening building placement.
6. Preset building, parking asset and custom building placement.
7. Save distance calibration.
8. Display measured route label.
9. Building properties, name and independent dimensions.
10. Duplicate, Undo and Redo.
11. Drag a custom boundary vertex and verify persisted change.
12. SVG export includes expanded geometry, names and road masks; no point handles.
13. PNG export file signature.
14. Switch maps, clear load cache, read original saved map from simulated folder and verify retained labels.
15. Emergency recovery download retains expanded objects and calibration.
16. Render-only 1,080-object fixture (1,000 buildings, 80 roads; mask cutoff exercised). No hardware or interactive performance guarantee.
17. No browser page errors in the final harness run.

## Compatibility / decisions

Schema 1 remains the map index and older-map format. Only maps using generated or custom boundaries, roads, building objects or calibration are promoted to schema 2; old landmasses are unchanged. v4.2.8 refuses schema 2. Keep pre-update library and full code ZIP separately. Never replace new data with old data without retaining independent copies. New procedural geometry is saved as coordinates, not regenerated on open. All new assets are local vectors. Roads share a layer; intersection markings are clipped at up to 64 roads / 12,000 road points, above which markings remain unclipped. Endpoint snapping is visual, no persistent network. Distance calibration assumes planar uniform scale. Freehand is sampled. Limits: 2,048 points per ring/road, 200,000 expanded points per map; existing 15,000 object and 16 MiB saved-map import limits remain.

## Remaining acceptance work

- Actual Edge/Chrome on real USB and hard-drive folders; disconnect and conflict handling with new object types, full writer backup/restore including images, and external saved-map import UI with expanded maps. Pure-model import/recovery and simulated map read/write were checked, not every live failure workflow.
- Production GitHub Pages, module loading through real HTTPS and integrated bookshelf iframe; mobile touch layout/pinch zoom; standalone offline executable (not included); actual PDF print/Save as PDF. PNG signature and SVG structure verified, not full cross-browser image fidelity.
- Large interactive maps, low-memory hardware, many roads with complex markings, source-image maps and independent series copies in real devices. The render-only stress fixture is a smoke check, not a speed guarantee. No claim of official public beta readiness.

## Chief QA acceptance checklist

Back up the full writer library; preserve the v4.2.8 ZIP. Use a disposable copy. Verify v4.3 footer after full code deployment and hard refresh. Try generating multiple islands, custom outlines, roads, buildings, properties, point edits and scale. Wait for Saved; reopen via a fresh browser session and compare. Export SVG/PNG/PDF; make a writer backup and restore to a new folder; test emergency recovery and image-backed map import. Then test real hardware and mobile. If rolling back, use a separate pre-update library copy, keep schema-2 work safe and do not delete or edit it in older code.
