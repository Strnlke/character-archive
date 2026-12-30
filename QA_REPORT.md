# CB v4.9 QA Report — December 29, 2026

**Private QA candidate | Base v4.8.6 | Not deployed**

| Check | Result |
|---|---|
| Automated Node regression | PASS — 332/332 (15 new) |
| All root JavaScript and ES-module syntax | PASS |
| HTML duplicate IDs and local resource references | PASS |
| Browser acceptance fixture syntax | PASS |
| Real Chromium execution | BLOCKED — executable missing, exit 127 |
| Actual Babynovo, desktop and physical USB | Pending Chief QA |

## Verified
- Rotated group footprints and shared transform frame. Live proportional resize, opt-in independent sizing of aligned rectangles, group corner anchor, rollback/cancel, one-step undo.
- Cross-type road endpoint extensions, true centerline snapping, T/X/collinear junction detection, curved path sampling, no parallel-road pulling.
- Road/rail group connectivity, persistent link/unlink, style/curve preservation, rekeyed independent copies and map combine.
- Stop sign/light creation, replacement, removal and undo; grass/concrete/planted roundabouts, ring snapping and gallery placement.
- SVG render tests exercise marking masks, roundabout island and export without editor-only overlays.
- Existing 317 automated checks pass with updated release/template assertions.

## Residual risks
Real browser interaction and visual quality require manual QA. Junction analysis is sampled and bounded on very large maps; marking masks limit to 80 nearby road surfaces. Linked roads remain separate objects, not welded shared anchors. Intersection symbols are independent assets and do not automatically relocate when roads change. No routing, overpass or collision avoidance simulation. New roundabout and traffic assets require v4.9; restore the pre-update writer backup for safe rollback. No writer content was modified. Commercial audit remains open.

## Manual QA
Use a disposable map; test angled parking group outline/scale/width and undo, cross-type junctions, connected and selected links, intersection controls, all three roundabouts, export and saved-map reopening. Retain v4.8.6 and a pre-update writer backup.
