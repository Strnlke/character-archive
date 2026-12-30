# Character Bookshelf v4.9.1 — Road and Edit Refinement

**December 29, 2026 | Base: v4.9 | Private QA candidate; not deployed.**

## Map navigation and selection
- Z (Select / move): drag empty space or locked assets to pan; drag unlocked assets to move them. B (Edit): drag an asset body to move it, drag handles to resize or bend it. Dragging empty space in B does not pan. Hold Space or use the middle mouse button for intentional panning in either tool. No automatic camera jump when changing tools or editing a placed object.
- Ctrl-click now resolves the actual rotated parking-space footprint, including clicks through selection overlays, and tolerates up to eight screen pixels of click jitter. Group highlights remain shape-following; group corner handles are now restricted to B to avoid intercepting selection clicks. Live group dimensions remain available in the inspector. Group resize/movement, lock protection and undo remain intact.
- Double-click selects the clicked asset for Edit. Locked assets remain protected. User can switch to Z and B without losing the selection; explicit double-click isolates an object for editing.

## Road and railway refinement
- Cross-type T-junctions and roundabout approaches receive curved flare geometry in shared rendering passes, with a surface-color transition and masked markings. Existing roads are not rewritten by the rendering. Junctions are illustrative cartography, not a lane-level road-design engine; very acute and parallel approaches do not receive flares.
- Point-to-point roads, paths and railways have a live Corner smoothing (%) slider. All original anchors remain; each interior tangent is shared across adjacent curves. Smooth corner applies an 80% tangent adjustment to the chosen anchor. Existing manual segment and midpoint handles are retained. Simplify route is an explicit, undoable approximation for overly dense routes; new freehand paths use distance-based simplification with a 180-point target. Dense roads display a sampled set of handles until simplified.
- Railways snap endpoints to other railway endpoints, not ordinary roads or incidental crossings. Compatible unlocked degree-two chains are physically welded into one road when placed with snapping enabled or explicitly linked. Curves are preserved and original pieces are restorable with Undo. Branches, incompatible styles, sources and locked pieces remain separate assets; unlocked compatible linked parts move together, and coincident shared anchors move together unless a locked neighbor blocks the edit. Exceptionally large chains are linked rather than fully welded (256 welds per action; components over 512 tracks are not physically welded). A welded single road cannot be unlinked back into its original separate pieces except by Undo.
- Ordinary road linking, roundabout variants and intersection controls remain. Existing roads/rail tracks are not migrated on opening. Existing rails can be joined with Link connected or Ctrl-click tracks and Link selected.

## Traffic controls
- New junction controls use a default width of 16% of the junction road width (1.1–5.5 map units); light height follows its aspect ratio. Existing manually resized controls retain their width when switched. Edit control size / rotation opens the standard live asset inspector without jumping the camera. Selection and B work with ordinary size/width/height/rotation controls.
- Stop sign and traffic light also appear directly in Roads & paths and remain in Stamps & assets > Top-down assets. Standalone sign defaults are similarly small. Old signs keep their existing size until manually resized; traffic controls remain independent editable assets, not automatically attached to future road geometry.

## Verification and release constraints
- 345/345 automated Node regression tests passed (332 previous plus 13 new), including actual handler tests for Ctrl-click, B movement, explicit pan, rail placement weld/Undo, smoothing slider and road palette. All root JS/MJS syntax, HTML ID uniqueness, local resource references and module imports passed. Updated browser acceptance fixture syntax passed; real Chromium launch unavailable (exit 127 because executable is missing). Real desktop visual QA, pointer behavior, map export fidelity and physical USB remain pending.
- Back up the writer folder before testing. Use the matching complete v4.9 base for the update-only ZIP or use the full release. There is no schema migration and no writer data is included. New corner-smoothing data is additive; preserve an independent pre-update writer backup before rolling back any app version.
- No GitHub deployment. No new third-party library, font or artwork; prior commercial-readiness licensing audit items remain open.

## Local smoke test
1. On a disposable map, try several closely spaced rotated parking bays: Ctrl-click each, enter B to resize or drag the group. Double-click a single object, drag it, and verify the viewport does not move; drag blank space in Z or Space+drag in B to pan. Check locked assets and Undo.
2. Connect a narrow road to a wide main road; connect approaches to roundabouts at several angles. Check whether the flared shoulders, surface transitions and markings look natural at normal and high zoom.
3. Draw two snapped railway segments; confirm one road is produced. Bend a midpoint and use Corner smoothing (%), then Undo. Try Link connected on old railway pieces, including a branch; confirm crossings do not weld. Test simplifying a dense freehand route.
4. Add a sign and traffic light via a junction and the road gallery. Edit the size and rotation, including on older oversized signs. Save, reopen, and export a map. Verify on Babynovo before editing Stern Lake.
