# Character Bookshelf v4.9.2 — Seamless Pavement & Roundabouts

**December 30, 2026 | Base: v4.9.1 | Private QA candidate; not deployed.**

## Scope and user-approved behavior
This targeted map update follows Aaron's v4.9.1 testing. The former overlay-based road junctions produced dark seams, spikes, and incorrect roundabout shoulders, especially when a roundabout was placed beside an existing road. Lots and Parking Lots also needed to merge visually with roads and one another. Preserve the approved railway linking, Ctrl-click/group selection, and Z/B select/edit navigation. No global navigation or unrelated tool changes.

## Pavement surfaces
- Roads of different types, blank Lots and pre-filled Parking Lots participate in a shared pavement-rendering pass. A common exterior mask removes internal curbs; both the surface and outer curb use the same vector fillet. Touching paved areas share a continuous surface without merging their saved objects. Parked bay marks remain individually drawn at their established spacing. Editable custom lot contours retain their original geometry, including curves and rotation.
- Connected stock asphalt shades are rendered as neutral gray (#929ba0) to avoid the former seam between main and residential roads and lots. Standalone assets keep their stored colors; custom colors and walking/dirt surfaces keep their own palette. Different materials retain a visual color transition. The shared pavement pass is drawn at the first pavement object's layer position, so conflicting legacy stacking of pavement against unrelated annotations can render differently.
- Standard intersection markings are clipped where pavement branches meet. Railways use their own renderer; they do not weld to roads, lots, or roundabouts.
- The new render-only module is world-maps-paving-v492.mjs. No writer schema change; no saved points or assets are rewritten on opening or by rendering. Derived extensions disappear when assets move apart; saved road controls remain directly editable. Locks, duplicate, Undo, and independent asset selection remain supported.

## Roundabouts
- Grass, concrete and planted center islands remain available. Road-to-circle connections are detected by footprint proximity, not only centerline intersection, in either placement order.
- Road endpoints within contact radius receive a short, smooth render-only approach into the outer ring; side-contact cases can use a small connector. The fillets use the real exposed boundary geometry and the island remains separate. Multiple approaches can share a roundabout. The junction inspector detects these actual footprint connections from both the road and the roundabout.
- This is illustrative vector cartography, not a lane-aware traffic-engineering system. Extremely tight, unusual, concentric, or overlapping geometries can require repositioning/resizing; the small local smoothing and auto-connection are approximate. Side-tangent connections can have a tighter throat than a radial approach. Existing signs remain independent assets and retain their sizes and positions.

## Testing and release
- 359/359 automated Node tests, including 14 new cases covering geometry, layer structure, independent hit targets, unchanged saved data, and inspector connection detection. Inkscape rendered ten production SVG fixtures (T/X, multi-entry and side roundabouts, roads with lots, touching lots, rotated curved lot, material transition, rail crossing); images visually reviewed. Pixel samples checked at ordinary junctions, road/lot joints and roundabout mouths.
- Browser runtime unavailable: the Chromium launcher exists but the executable is missing. Desktop pointer behavior, save/reopen and browser PDF/PNG export fidelity still require local testing; large real maps need a responsiveness check. Earlier commercial-readiness and licensing audit remains open; no new external dependency, asset or font.
- For GitHub update-only, overlay all enclosed files onto a complete v4.9.1 app tree. Backup writer data first. The full ZIP is self-contained. No writer content is included, no schema migration, and no deployment performed.

## Local acceptance
1. On a disposable copy of From Scratch, inspect the formerly glitchy road joins and roundabouts. Add a new roundabout beside an existing road end, then connect two additional approaches. Move the roundabout away and back; look for natural curbs at several zoom levels and confirm the inspector updates.
2. Join a narrow road to a wider main road and then to a blank Lot or Parking Lot. Join two lots at a common edge; keep parking bay positions, resize a lot, test a curved custom lot, and ensure no internal curb remains.
3. Confirm Z/B selection, Ctrl-click parking bays, group transforms, locks, railway welding, smoothing, Undo, save/reopen and map export. Test on Babynovo and the main PC before rebuilding Stern Lake.
