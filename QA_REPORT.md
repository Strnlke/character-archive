# QA report — Character Bookshelf v4.8

December 28, 2026 · World Maps Overhaul · QA candidate

**Automated result: 245/245 passed. Not live-browser certified.**

- 231 inherited checks (version-only expectations updated): passed.
- 14 additional checks: passing. Curve paths and insertion geometry, validation, snapping, copying/rotation/recovery, independent region copy, tool-control IDs and simulated module/session transitions, plus typographic search matching.
- JS/MJS syntax and Python browser fixture parsing: passed. HTML IDs unique; navigation, gallery styling, portable setup, and recovery source files unchanged.
- Chromium executable missing locally. No live browser results, image codec tests, visual screenshots, or real flash-drive test claimed.

## Acceptance checklist (disposable library)

1. Confirm v4.8 and no change to global navigation or deletion controls. Open World Maps at 1920 px and a narrower desktop size; check icon labels, fixed inspector, fit/pan/zoom, active tools, input focus.
2. Draw a point-to-point road, change to another tool and verify it persists; test incomplete road blocking and Esc cancellation. Undo/redo without loss of map.
3. Double-click a road, select a diamond, Curve; drag handles, insert/remove anchor, Straighten and undo each completed gesture. Save, reopen, export. Check old roads still render in their prior form before manual modification.
4. Place several assets in repeat mode; duplicate and resize/rotate using inspector then Apply. Verify one undo per apply, original remains intact and shortcuts are blocked inside typing fields.
5. Zoom to part of a map, Maps > Copy visible area; verify distinct map/family, editable geometry, image crop, original unchanged. Reopen both from local writer folder.
6. Import a standalone SVG, confirm generated PNG; reject external/active SVG. Import JPEG XL only on a browser with decoding support; unsupported case must show clear conversion guidance. Verify source PNG re-link and backup.
7. Search a phrase ending in a straight quote when source ends in a smart quote; test apostrophes and the earlier ligature phrase. Check exact highlight range, next and previous matches, no source mutation.
8. Verify Saved and reopen from copied test writer folder on another computer. Test removal warning only with disposable files.

**Rollback:** restore v4.7.6 app and the pre-update writer-folder backup. New curved geometry uses additive optional controls; earlier apps cannot display them. Mobile work stays deferred.
