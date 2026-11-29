# Character Bookshelf v4.3 — World Maps Expansion

**Date:** November 29, 2026. **Status:** QA candidate; real-device acceptance required. **Base:** complete v4.2.8 release. This is the browser/web release, not the separate standalone offline executable.

## Installation and first use

1. Keep the entire original v4.2.8 ZIP and make a separate copy of your writer library, including `world-maps` and its source images. Test v4.3 with a disposable copy first.
2. Publish all files from this ZIP over the application code (not the writer library). Preserve relative paths. Hard-refresh Edge/Chrome and confirm the Bookshelf footer is v4.3. Alternatively, serve the package from a compatible local HTTP/HTTPS origin; double-clicking `index.html` is not a supported installation procedure. No new network services or external assets are required by the map tools.
3. Open World Maps from a novel or series, then select **Map tools** in the existing toolbar. Existing pencil, text, stamp and eraser tools are retained.

## New tools

- **Terrain:** choose Irregular landmass or Island cluster; adjust roughness, width, height, number of islands and color, inspect the preview, then click to place. Regenerate selects a new preview; each successful placement prepares a new random preview. New maps created with an irregular outline also get randomized geometry. Existing outlines stay unchanged. Oval, rectangle and triangle placement is also available.
- **Custom landmass / water / building:** choose Point-to-point or Freehand. In point mode, click vertices and click Finish (or Enter); for closed boundaries, clicking near the starting point also finishes. Freehand closes and fills on release. Smooth corners is optional. Escape or Cancel / navigate discards the unfinished shape.
- **Road / path / railway:** choose residential, main, highway, dirt/gravel, footpath or rail style. Adjust width, color, lane markings, endpoint snapping and optional smoothing. Draw a two-point straight route, longer point-to-point route or freehand route. Finish commits one independently editable road.
- **Building / infrastructure:** choose from 24 top-down templates (including houses, apartments, school, hospital, church, police, fire station, store, restaurant, office, warehouse, barn, gas station, parking, bridge, park, sports field, water tower, and basic footprint shapes). Set width and height independently and click to place. Custom building uses the shared closed-boundary tool.
- **Edit:** leave Map tools and double-click a visible filled part of an expanded object or the road surface. Use Properties for name, notes, color, dimensions/rotation or road style/width/markings, smoothing and layer order; Edit points exposes draggable control points. Duplicate, Rotate and Remove are available in the contextual strip. The existing Object menu and copy/paste shortcuts still work. Road resize changes stroke width; route changes use Edit points. Names appear on the map; notes are not printed.
- **Set scale:** click two reference points, then enter the known real-world distance and units (meters, feet, kilometers or miles). **Measure distance** accepts two or more points; click Finish to calculate. Scale is stored; measurement overlay is temporary and excluded from exports. Uncalibrated maps report map-coordinate units, not real-world distances. Clear scale is available in the calibration dialog. The scale assumes a flat, uniformly scaled map.

## Compatibility and rollback — important

The map index and ordinary writer/novel schemas remain unchanged. Existing schema-1 maps open as before; adding generated/custom geometry, roads, buildings or a scale promotes only that map to **schema 2**. New expanded maps cannot be opened in v4.2.8. The old validator refuses them rather than silently dropping geometry. The newer version reads both formats; map copies, imports and recovery retain the expanded data. No automatic migration of existing files occurs. Do not use older application code to edit expanded maps. If rolling back, use a separate copy of the pre-v4.3 library; retain the new schema-2 files/backups separately for later use in v4.3. Never overwrite the only copy of new work.

## Known boundaries

- Roads share a transportation drawing layer anchored at the first road in the object's order. Road layer ordering is within that shared arrangement; road outlines and surfaces are rendered in passes for at-grade intersections. Lane marking masks are applied when the map has at most 64 roads and at most 12,000 road points; larger road collections retain markings without intersection cutouts. Bridges are placed assets, not automatically recognized grade-separated intersections. Snapping joins endpoints visually, not a persistent routing graph.
- Geometry safety limits: 2,048 saved points per individual boundary ring/road and 200,000 expanded geometry points per map; the existing 15,000-object limit remains. Very detailed freehand input is sampled. The existing map JSON import limit remains 16 MiB. A map with large source images or a dense drawing still needs hardware testing.
- No change to mobile pinch zoom/sidebar, writer reconciliation, desktop bookshelf appearance or standalone executable packaging. No AI generation or new external service is used.
- See `QA_REPORT.pdf` and `QA_REPORT.md` for exact coverage. Local file/USB, live deployment, real mobile, integrated iframe, writer-wide backup/restore and PDF print acceptance remain outstanding for this release.
