# Character Bookshelf v4.9.2 — Seamless Pavement & Roundabouts

December 30, 2026 | Base v4.9.1 | Private QA candidate | Not deployed

- Shared exterior curb and continuous pavement for mixed road types, Lots and Parking Lots.
- Footprint-based roundabout connections and curved approaches in either placement order.
- No rewriting of original geometry; preserve railways and approved selection/edit workflows.
- 359 Node tests passed; ten production SVG scenarios visually reviewed. Desktop Chromium not available.

---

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

---

# Character Bookshelf v4.9 — Road Network Expansion

**December 29, 2026 | Base: complete v4.8.6 | Private QA candidate; not deployed.**

## Selection and group transforms
- Ctrl-click (Cmd-click on Mac) in Select / Move or Edit still toggles assets. Highlights now follow each asset's actual footprint, including rotated parking spaces, curved Lots, terrain paths, glyphs and drawn strokes. Roads use a path-following translucent highlight; symbols highlight their drawn ink. Locked selections remain distinct where applicable. Multi-selection also shows one dashed group frame with four resize handles, rather than independent axis-aligned boxes.
- In Z or B, drag a group frame corner or use the inspector's live Scale, Group width and Group height fields/sliders. Position, size, road/stroke widths and relative curve vectors scale together. A group of parallel rectangular assets uses a common rotated frame: an angled parking row scales along its own axes. Keep proportions is enabled by default. Aligned rectangles can explicitly opt out for independent width/depth; heterogeneous or differently rotated groups retain proportions to prevent shear. Resize is centered for inspector edits; opposite corner is fixed during corner drag. Locked members prevent group resize, move or delete. Every resize gesture is one undo transaction, with cancellation restoring original geometry.
- Standard parking dimensions and per-asset proportional resizing from v4.8.5 remain. Automatic marked-lot bays still keep their own specified size while the footprint changes. Existing copy/move/delete/lock actions remain.

## Road network
- New road/path/railway endpoint snapping accounts for actual road widths (including other road types and roundabouts). Editing a road endpoint also snaps if Snap ends is enabled. Existing near-touching endpoints render small centerline extensions when approaching another road, without rewriting original saved geometry. Outlines are rendered together before surfaces; spatially adjacent road masks cut markings through intersections, with an 80-neighbor per-road safety bound. Very large geometries use bounded sampled centerlines for analysis; curves and near-edge joins are approximations, not engineering-grade calculations. Old parallel roads are not automatically pulled sideways.
- In Select / Move or Edit, Road network > Link selected creates a persistent link for two or more explicitly selected roads, regardless of style; Link connected discovers at-grade connected roads in the same transport class (rail versus non-rail), excluding roundabout assets. Existing linked sets merge. In Z, clicking a linked member selects its linked network for movement, group resizing, duplication, lock/unlock or deletion. Double-click a road to edit its own anchors/curves in B; links do not weld anchors or force simultaneous point edits. Unlink selected removes the link from selected roads. Locked roads must be unlocked before link mutations. Linking is one history transaction. Independent copies use fresh network IDs; separate combine batches are kept independent.
- Selecting one road or roundabout shows detected junctions in the inspector. Locate junction frames the selected intersection; use Traffic control > None / Stop sign / Traffic light to add, swap or remove an editable map symbol. The generated marker is an independent asset placed at the junction; it can be moved or resized, but it does not automatically follow a road changed later. Reposition or remove it using ordinary selection/edit tools if the road is redesigned. The list shows up to 200 junctions for a selected road. Junctions represent at-grade cartography; no routing logic, lane-by-lane rules or overpass simulation is added.
- Roads & paths gallery has Roundabout · grass, concrete and plants; selecting one brings up placement size/color/opacity and preview. Default placement is 90 × 90; the center island and road ring render together. Approaching roads can snap to the ring. Roundabouts are also available in top-down assets, and their individual Edit panel changes island type without rebuilding the object. Stop sign and traffic light also appear in top-down assets. New icons and templates are original programmatic vector shapes; no additional third-party assets/dependencies/fonts.

## Verification and compatibility
- 332/332 automated regression tests passed (317 prior plus 15 new). Existing version and template count assertions were updated to match accepted scope. New tests include mixed-type joins, legacy endpoint extensions, parallel road preservation, curved projections, roundabouts, rotated group frames and fixed-corner resizing, live transaction/undo, link isolation through copy/combine, linked selection and unlink, intersection control persistence, actual SVG rendering/export and gallery placement. All root JS/MJS syntax, HTML IDs and local resources checked. Browser acceptance fixture syntax checked; real Chromium unavailable (exit 127). Desktop visual and physical USB verification pending.
- Existing map schema 1/2 files remain readable and no existing file is migrated. New roundabout and traffic-control templates require v4.9; do not roll code back to v4.8.6 against a map containing these new assets. Keep both app fallback and a pre-update writer-folder backup. No writer content changed by this build; no deployment.
- Outstanding commercial-readiness audit items, including nested JSZip license notices, remain unresolved. Private QA only.

## Install and smoke test
1. Back up the writer folder and retain complete v4.8.6. Overlay GitHub Update Only on complete v4.8.6, then reload and verify v4.9. No automatic deployment.
2. On a disposable map, create an angled row of parking spaces. Ctrl-click three, confirm each outline follows its footprint and the shared frame is aligned. Drag a group corner, check Scale/Width/Height and one-step Undo. Uncheck Keep proportions on aligned spaces, and test locked groups.
3. Join a residential road to a main road, then dirt, footpath and rail where appropriate. Confirm no dark end cap crosses the parent road and newly drawn endpoints snap. Test a curved road and a legacy near-touch junction. Link a railway made of several connected segments; Z selects the group, double-click edits a single member, and Unlink restores independent selection. Test group duplicate and one-step Undo.
4. Select one road, choose and locate an intersection, add a stop sign, switch to a traffic light, then remove and undo. Add each roundabout style, connect roads to its ring, resize, and switch island type. Save, reopen and test map exports. Test on Babynovo and main PC before working on Stern Lake.

---

# Character Bookshelf v4.8.6 — Multi-Selection & Duplication

**December 29, 2026 | Base: complete v4.8.5 | Private QA release candidate; not deployed.**

## World Maps
- With Select / Move (Z) or Edit (B), Ctrl-click (Mac: Cmd-click) toggles individual assets in the selection, including locked assets. Each selected asset receives a blue outline; locked group members use dashed outlines. Modifier clicks never move the map, mutate saved objects or create undo entries. Ordinary blank click clears selection; Escape clears in Select / Move; the group inspector also provides Clear selection. Once selected, a group can be dragged in Z by any member when all members are unlocked. In B, a regular click selects one asset for detailed edits.
- The group inspector provides selection count, Copy, Duplicate, Delete and Clear selection. Existing shortcuts C / Ctrl+C, V / Ctrl+V, X, Ctrl+D and Ctrl+Z apply to groups. All members retain relative positions, z-order within the group, individual appearance/rotation/dimensions, geometry, and lock state when copied. Duplicates have independent IDs and null source provenance. Group duplication selects the new copies. Copy is transient and resets on a map change; repeated paste places the copied geometry close to its preceding paste.
- Existing Lock options menu supports locking or unlocking only the selected assets as a single operation. In a mixed selection, both Lock selected assets and Unlock selected assets are available. Map-wide lock/unlock and the locked asset browser remain unchanged. Mixed or fully locked groups cannot move or delete until all selected members are unlocked; dragging such a group pans instead. Locked assets may be duplicated, with locks preserved.
- Duplication now uses asset geometry instead of the historical fixed 30-unit diagonal offset. Single parking spaces advance along their rotated local width axis, with a small gap proportionate to their actual width. Other single assets and groups use a small bounding-box-relative offset; all group members receive the same translation. The algorithm tries alternative nearby directions if the primary placement would leave the canvas. Crowded, oversized or edge-adjacent copies can still overlap: there is no automatic collision avoidance or snapping. Text/shape bounds are geometric estimates, not pixel-perfect.
- Move, duplicate, paste, delete and selected lock/unlock use one existing validated map-history transaction per action. Undo/redo prunes invalid selection IDs, and no group/clipboard state is persisted. Individual edit handles apply only to single selection. No writer-data or map-schema migration, dependency changes, font changes, or global-navigation changes.

## Verification and scope
- 317/317 automated Node tests passed (307 previous plus 10 new). Tests cover group modifier clicks, locked handling, group movement and cancel/undo/redo, lock/unlock and delete, clipboard and duplicate properties, rotated/scaled parking duplication, canvas-edge fallback, and curve/local geometry preservation. Root JS/MJS syntax and HTML IDs/local resources checked. Browser fixture syntax checked; attempt could not launch because the Chromium executable is missing (exit 127). Visual, real pointer and physical USB testing remain pending.
- Road Network Expansion v4.9 remains separate: smart cross-type road junctions, intersection controls, roundabouts and linked roads/railways. No implementation of that package here.
- Existing commercial-readiness audit items remain open, including nested JSZip license notices. For private development/testing only.

## Install and smoke test
1. Back up the writer folder and retain the complete v4.8.5 fallback. Overlay GitHub Update Only on complete v4.8.5; confirm 4.8.6 after reloading. No automatic deployment.
2. In a disposable map, Ctrl-click several assets (including a locked one) and inspect selection highlights and count. Toggle one off; clear the selection and repeat. Try Lock selected assets and Unlock selected assets and check that unrelated assets remain unchanged.
3. Select unlocked objects. In Z drag a selected member; confirm all move together and one Undo restores the group. Use Ctrl+D repeatedly on a rotated, scaled parking space; verify copies are next to one another. Duplicate several assets and check relative positions and locks. Copy/paste, delete and undo. Reopen after Saved.
4. Check on Babynovo and your main device. Keep a backup and wait for Saved before disconnecting a USB drive. Keep Stern Lake production maps intact until the candidate passes your testing.

---

# Character Bookshelf v4.8.5 - Asset & Interface Refinements

**December 29, 2026 | Base: complete v4.8.4 | Private QA release candidate; not deployed.**

### Map-only interface
- The rail, map list, inspector and scrollable inspector menus have quiet thin scrollbars, transparent tracks and muted thumb colors in dark and light themes. Rail buttons fit the available width without horizontal overflow; shorter viewports use smaller buttons and gaps. Global navigation remains unchanged.
- The existing Lock options menu in Select/Move and Edit now includes a searchable, type-filtered list of locked assets. It includes implicitly locked terrain, user-supplied names or label text, type-based ordinal fallback names, and up to 100 results initially with Show more. Filtering covers the entire active map, not just the displayed rows. Locate zooms to the asset and highlights a locked selection without altering data; Unlock locates that same asset, releases its lock and registers exactly one verified autosave/undo transaction. Bulk actions remain unchanged. A stale row cannot mutate another map. Selecting the map or moving the viewport does not create an undo checkpoint.
- The location frame uses geometric bounds (including road control points, rotated footprints, and curved Lot boundaries; text bounds are approximate). The asset's name or text is inserted as plain text, not HTML. Numbered fallback names are display-only and may change when objects are reordered; no name or ID is rewritten.

### Parking and proportional sizing
- Standalone parking spaces use the same shared 9 x 18 map-unit defaults as generated marked-lot bays in both the visual asset gallery and the older building placement control. These are map proportions, not calibrated engineering measurements. Existing spaces retain their actual saved dimensions; no conversion or migration is done.
- Parking placement and the selected rectangular-asset Edit panel now provide a live Scale field/slider. Parking space scale uses the standard bay width as its 100% reference; other rectangular assets use a reference width from selection. Width/depth or width/height changes preserve the aspect ratio by default. Uncheck Keep proportions to explicitly permit independent width/height and corner resizing; corner resizing keeps the opposite corner fixed. Re-selecting an asset defaults back to proportional sizing. Size controls are session-only; width and height are the existing persisted fields. Scale changes use the current proportion, even after custom dimensions are chosen.
- Reset to standard size restores a parking space to 9 x 18 without changing its location, rotation, color or lock state. Duplication preserves the exact current dimensions and rotation. Blank Lot point/edge morphing is intentionally still independent of proportional scale. Marked parking bays retain fixed dimensions when the overall Lot is resized; standalone spaces can be resized deliberately. Existing custom bay settings and lock protection are retained.

### Verification and scope
- 307/307 Node checks passed (297 prior plus 10 new); version-only assertions in four existing test files updated to v4.8.5. Focused tests cover locked list rendering/filter/pagination/locate/unlock, stale map isolation, standard bay geometry, gallery and legacy placement, live scale and reset, locked/explicit independent dimensions, rotated corners, duplicate dimensions and one-step Undo. All root JS/MJS syntax and HTML entrypoint IDs/local paths checked. New browser acceptance fixture syntax-checked; real browser test attempted but Chromium cannot launch (missing executable, exit 127). Visual layout on Babynovo, real mouse interaction, and physical USB acceptance remain pending. No writer files modified.
- This is Package A only. Road Network Expansion (smart junctions, intersection controls, roundabouts, road/path linking) is reserved for v4.9 after the writing goal. No map schema, font assets, recovery design, or third-party dependency payload changes.
- Outstanding v4.8.4 IP/licensing audit items, including nested JSZip license notices, remain unresolved and must be handled before public/commercial distribution. Package is for private testing and development.

## Install and smoke test
1. Back up the writer folder and retain complete v4.8.4. Overlay the GitHub Update Only ZIP on complete v4.8.4, preserving paths. Confirm 4.8.5 after reload. No automatic deployment.
2. On Babynovo, use a normal browser window and full screen. Check that the rail never covers its icons or scrolls horizontally; confirm every tool is accessible.
3. In a disposable map with several locked assets, search by name, then filter to Roads & Paths or Buildings & Lots. Click a result to locate it (still locked), then use its Unlock action and Undo. Check map switching and bulk lock/unlock, and reopen after Saved.
4. In Stamps > Top-down choose Parking space. Confirm 9 x 18; use the Scale slider to shrink to 50%, place it, duplicate, double-click, and resize by a corner or Scale. Width/depth should retain proportions unless unchecked. Reset to standard size, confirm Undo/Redo, and reopen the map after Saved. Check a marked lot still changes bay count instead of stretching its individual bays. Check a blank Lot can still morph.
5. Verify original maps, typography and SVG/PNG/PDF exports on a spare map before working on production Stern Lake. Wait for Saved before disconnecting any drive. Do not use the private QA candidate as a commercial release.

---

# Character Bookshelf Release History

## v4.8.4 - Map Locks and Typography

**December 29, 2026 | Base: complete v4.8.3 | Release candidate; not deployed.**

### Map asset locks
- The right-hand Select/Move (Z) and Edit (B) inspector now contains one **Lock options** dropdown. It displays the number locked out of the total, offers the contextual Lock selected asset / Unlock selected asset action, and groups Lock all assets and Unlock all assets in the same menu. The bulk actions are available even without a selected asset. Empty, fully locked, or fully unlocked maps disable inapplicable actions.
- Bulk operations affect only the open map and save through the existing verified autosave workflow. Each actual bulk operation is one undo checkpoint, preserves the previous lock states on Undo, supports Redo, and creates no checkpoint when nothing changes. The default implicit terrain lock remains intact until explicitly unlocked. Unlock all intentionally includes terrain. If validation rejects a change, it restores the original snapshot and does not report success. Individual locking and legacy map behavior remain compatible.
- Locking is an editing safeguard, not an access-control mechanism: locked assets can be selected, copied, and used in map copies, but remain protected against normal editing, moving, resizing, deleting and erasing until unlocked.

### Map typography
- Expanded the Text placement controls and selected text Edit inspector to 26 typeface choices in grouped, scrollable dropdowns, with each option shown in its own typeface. Font changes are live, without opening a separate dialog; the existing inline label editing, size, rotation, color, opacity, bold, italic and alignment controls remain available.
- Fourteen bundled families: Inter, Roboto, Carlito, Lato, Montserrat, Cormorant Garamond, Lora, Bodoni Moda, Playfair Display, Oswald, Bebas Neue, Barlow Condensed, Caveat, and DM Mono. These 47 original TrueType faces are included locally with their SIL Open Font License 1.1 notices and source provenance (SHA-256 checksums, copyright and internal license metadata). No proprietary system font binaries are distributed. Twelve device font choices reference locally installed fonts only, with generic fallbacks; the six legacy IDs and stacks are preserved. A missing optional device font falls back to the available system font. Browser-synthesized bold/italic may be used for families without those particular faces. Local fonts do not require an external font service.
- SVG exports embed the bundled faces used by the map and their original license notices. The existing PNG/PDF export paths consume the same generated SVG. Device font files are never embedded. The actual rendering of embedded fonts in downloaded SVG, PNG and PDF is still subject to desktop acceptance testing. SVG files may be larger when bundled fonts are used.
- The dropdowns support outside-click dismissal. Keyboard activation of a dropdown does not accidentally finish an inline label; Escape closes the menu first. UI changes are confined to World Maps; global navigation and writer folder format are unchanged.

### Verification
- **297/297 automated Node checks passed** (286 previous plus 11 new). The recovered checkpoint's two initial failures were incorrect test fixtures (legacy font ID and invalid road geometry); these are corrected, and a real false-success status edge case is fixed. New checks cover each object kind, mixed implicit/explicit locks, empty map, bulk lock/undo/redo, no-op checkpoints, rollback, serialization, current-map isolation, picker buttons, keyboard handling, catalog validation, file integrity and license inclusion. All root JS/MJS syntax checks and unique HTML IDs/local script-style paths pass.
- The Playwright acceptance fixture syntax-checks, but the browser runner cannot launch because the Chromium executable target is absent (exit 127). Real browser layout, UI interaction, downloaded-image typography and physical-drive behaviors remain unverified. Do not treat this as a live-browser acceptance pass.
- Full and update-only archives contain no writer data. The update is an exact overlay of the verified complete v4.8.3 release. Global navigation source files are byte-for-byte unchanged.

## Install and smoke test
1. Back up the writer folder and retain the complete v4.8.3 application for rollback. Extract the **GitHub Update Only** ZIP over the complete v4.8.3 application root, preserving folder paths (particularly fonts/). Deploy normally, hard-refresh, confirm v4.8.4.
2. On a disposable map, place terrain, stamps, a road and a label. Enter Edit (B), click blank canvas, open Lock options, Lock all assets; verify panning/selecting without moving. Undo restores the mixed lock states in one action; Redo re-locks. Unlock all also unlocks terrain. Relock terrain if desired. Reopen the map to confirm persistence.
3. Press D, choose a bundled typeface, place and type a label. Double-click to Edit; change typeface, size, color and opacity live, then finish. Check previews, old labels, keyboard/outside-click dismissal and saved font choice after reopening. Export SVG, PNG and PDF to check font appearance. For consistent portability prefer bundled families rather than optional device fonts.
4. Wait for Saved before removing the flash drive. Only after these checks pass use v4.8.4 to rebuild Stern Lake. Keep a data backup because older app versions do not recognize the new font IDs.

---

## v4.8.3 - Map Editing Tools

**December 28, 2026 | Base: complete v4.8.2 | Release candidate; not deployed.**

### Dedicated Map Editor
- Z now selects and moves unlocked assets; B opens dedicated Edit mode; Roads and Paths now uses R. Double-click in Select/Move or Edit automatically activates Edit, including road points, lot boundaries, stamp transforms, and inline text. Placement tools keep placement priority. Edit mode allows panning without translating objects by dragging their bodies. The right inspector shows the selected asset's lock and Edit action in Z, detailed property controls in B. Existing map shortcuts and global navigation remain unchanged.
- Persistent locking applies to all six annotation kinds (terrain, stamps, text, pencil strokes, roads, buildings/lots). Legacy and newly created terrain defaults to locked; other assets default to unlocked. Lock and Unlock are undoable saved changes. Locked assets remain selectable, display a lock indicator, pan rather than move, and cannot be resized, rotated, changed, erased or deleted until unlocked. Copy and duplicate remain available and preserve the object's lock state. Whole-map destructive actions retain their existing explicit confirmation; lock is per asset, not a security control.
- The marked **Parking Lot** uses fixed 9 x 18 map-unit bays by default, a two-bay-width aisle when two rows fit, and markers open toward the aisle. Existing explicit bay dimensions and existing individual space dimensions are preserved; old marked lots without explicit bay dimensions adopt the new defaults. The new standalone Parking Space uses identical 9 x 18 dimensions, with independent width and depth fields that are not affected by the general stamp scale. Parking Lot and Lot have independent default 90 x 54 placement dimensions. These are illustrative map proportions, not calibrated real-world engineering standards.
- Blank parking lots are now called **Lot**. The existing parking-blank asset ID is retained. Both rectangular and custom Lots can be edited directly: drag white anchors, bend a blue midpoint on any edge, insert/remove anchors, or straighten an edge. No automatic stripes are added. Curve controls are stored with the closed boundary; existing simple rectangles are not converted until edited. Manual edge editing replaces automatic boundary smoothing. Width and depth remain editable reference dimensions for scaling the shape; rotation applies to its entire outline.
- Pencil now supports solid, dashed, dotted and dash-dot strokes, adjustable dash length and gap, width, color, opacity, smoothing and rounded/flat/square ends. The inspector previews styling live; the actual drawn path matches it. New strokes store raw anchors and style rather than baking smoothing into geometry. Edit existing strokes through B to adjust all options or move anchors. Long new strokes are adaptively thinned at the existing point safety cap.
- All changes remain local to the writer folder and are additive within the existing map schema. No library migration or user data in the release. Update-only package is an exact overlay of full v4.8.2; global navigation files are unchanged.

### Verification
- 286/286 automated Node checks pass (270 previous, plus 16 new checks). Existing tests were updated to reflect the deliberate shortcut, lock and parking dimension changes. New tests cover actual controller lock toggles/undo, Edit selection and double-click, lot midpoint gestures and undo, pencil freehand creation and live edit, parking placement dimensions, lock serialization, invalid fields, curve closing edges, region copies and bay layout.
- All root JS/MJS parse, entrypoint IDs are unique, and the new Playwright fixture syntax-checks. Chromium failed to launch because its executable target is missing (exit 127); actual browser pointer, appearance, desktop layout, and physical-drive acceptance remain unverified.

## Install and test
1. Back up the writer folder and keep complete v4.8.2 for rollback. Extract the update-only ZIP on the complete v4.8.2 application root, preserving paths. Deploy normally, refresh, confirm 4.8.3.
2. On a disposable map, test default locked terrain, locking a stamp, panning, unlock/rotate/resize, and reopen to confirm persistence. Double-click roads and assets; press B to edit and R to draw roads. Test curved Lots including closing edge, independent parking space sizing, pencil styles and live edits, Undo/Redo, and the existing curved measurement tool.
3. Check actual screen rendering and interaction in Edge/Chrome before rebuilding Stern Lake. Wait for verified Saved before disconnecting the drive. Preserve a writer-folder backup because older app versions do not enforce new locks or display all new geometry/style fields.

---

## v4.8.2 - Map Navigation & Measurement

**December 28, 2026 | Base: complete v4.8.1 | Release candidate; not deployed.**

### World Maps refinements
- Terrain is protected from accidental drag movement by default. Dragging land or empty canvas pans. Click land to select it, then choose Enable terrain movement in the right inspector to intentionally move or corner-resize that one object. Press Z, select another object, switch tools, or switch maps to relock. Numeric inspector dimensions and explicit Edit points remain available.
- Distance measurement uses the road midpoint interaction: click two or more points, drag a blue midpoint to curve a segment, or drag a white endpoint to refine it. The first midpoint drag finalizes the draft path for editing; Enter also finishes it. The controller uses adaptive cubic subdivision to estimate actual curve length, not the endpoint chord or the screen zoom. It updates the readout live and switches between metres/kilometres or feet/miles according to magnitude. Uncalibrated maps show map units. New measurement, Straighten path and temporary undo/redo operate independently of saved annotations. Measurement routes are temporary and clear when leaving the tool.
- Map scale calibration is now in the right-hand inspector, with a visible reference line and explicit Set scale. Clearing scale is undoable. Scale assumes a uniform flat map. File-management dialogs (new/copy/import/export/relink) and destructive confirmations are intentionally retained; no routine object-property or scale modal is launched.
- Marked parking lots maintain fixed bay dimensions when resized; the number of bays changes. The layout follows the longer side, uses two rows if the space permits, and never stretches a partial bay to fill the remainder. Existing parking asset IDs remain unchanged, but existing marked lots now render with this adaptive layout. Default bay dimensions are 12 x 24 map units, adjustable independently on each marked lot; those defaults are illustrative, not calibrated engineering standards. Also added blank rectangular parking, custom polygon/freehand parking, and a standalone space asset. The standalone space defaults to the same dimensions at 150% placement scale.
- Stamp placement takes precedence over objects underneath it, even if they overlap. Select/Move handles selection; the former lingering translucent placement ghost has been removed from stamp mode (the inspector preview remains).
- The inline text field measures actual glyph width using the selected font instead of a character-count approximation. It has a small caret/padding allowance and stays within the viewport.
- The map host follows the actual global toolbar edge and covers the underlying page with an opaque layer. The local map toolbar is isolated from overflowing content. This targets the reported clipped visual artifacts; verification on the user's display is still required.
- Global navigation source files have not changed. No writer data is included, no index schema migration, and the same verified local-save workflow stays intact. New parking asset types and optional bay dimensions are additive; older releases may not understand the new assets, so keep the pre-update writer backup for rollback.

### Verification
- 270/270 Node tests pass (258 previous, plus 12 new). All root JS/MJS parse, and the three HTML entrypoints have unique IDs. New tests exercise actual state/pointer handlers for terrain lock and pan, stamp priority, measurement midpoint and endpoint gestures, cancellation, independent undo, calibration form, and custom parking polygon; mathematical tests check bay geometry, curve-length accuracy against dense samples, and adaptive units.
- Chromium launch was attempted; the environment's executable target is missing. Live-browser layout, text sizing, pointer interaction, user-reported toolbar artifact, and physical removable-drive behavior remain unverified. The new Playwright fixture is syntax-checked, not executed to completion.

## Install and test
1. Back up your writer folder and preserve complete v4.8.1.
2. Extract the update-only ZIP onto the complete **v4.8.1** repository root, preserving paths. Deploy through your usual GitHub workflow and refresh to confirm 4.8.2.
3. Test in Jerryland/Terryland: drag land to pan, click land and unlock to move intentionally, press Z to relock; stamp atop another stamp; resize a marked lot, draw a custom lot and add a single bay; type wide and narrow glyphs in a label; calibrate scale in the inspector and bend a measurement midpoint. Verify map data remains unchanged by temporary measurements. Wait for verified Saved before removing the drive.

---

# Character Bookshelf Release History

## v4.8.1 - Map Editor Interaction Refinement

**December 28, 2026 | Base: complete v4.8. Release candidate; not deployed.**

### Creative tools
- Road midpoint handles appear when a point-to-point road is finished or selected. Drag the blue midpoint directly; the segment bends under the pointer and its endpoints stay fixed. White anchors remain draggable. Advanced Bézier handles are optional. Straighten, insert and remove anchors remain available. Existing automatically smoothed roads retain their original rendering until explicitly converted to manual segment geometry.
- Stamps use a visual asset gallery with **Symbols & nature** and **Top-down** tabs. The house icon and overhead footprint are separate, labeled variants of the same concept. Existing asset IDs and map objects remain intact. Click to place; Shift-click places over existing assets. The Buildings rail button leads to the Top-down tab. Repeat placement remains optional.
- Select or double-click an asset to reveal its proportional corner handles, which resize while keeping the opposite corner fixed. Stamps, overhead buildings and terrain use live transforms. Scale/size, rotation, color and opacity update on input; width/height, road style, markings, notes and layer controls are context-dependent. Sliders and numeric fields remain linked. One completed slider/drag edit produces one undo checkpoint, not one per movement. Escape cancels an in-progress gesture.
- Text is entered directly on the map, including double-click edits of existing labels. The inspector supports typeface (six local font stacks), size, bold/italic, alignment, color, opacity and rotation. Enter completes the label; Escape cancels; empty new labels are discarded. The editor returns to Select/Move after creating or editing a label. Typography is additive and old labels retain default styling.
- Every tool has purposeful controls in the same inspector: pencil stroke preview, terrain and road visual palettes, generated-shape preview and dimensions, measurement scale/distance controls, eraser stroke hit radius, and selection/transform options. The canvas stays in place. No visible Apply changes button for annotation properties.
- Z/C/V/X/A/B/D/F/Q/W continue to select tools or perform map operations, including when focus is on the host toolbar while World Maps is open. Ctrl+Z/Y/Shift+Z/C/V/D/S are supported in the map; ordinary typing and dialogs are excluded. Map keyboard routing is scoped to the map workspace and not the application's global layout.

### Data and constraints
- Global navigation files, layout, manuscript, binder, character tree, local-folder storage, and recovery design stay unchanged. Version labels and tutorial updated. No migration of existing map objects, no user data included. New optional opacity and text style fields are validated and stored in the same map-file schema. Fonts use local system fallbacks rather than downloading a font. The map’s visual opacity is applied to rendered objects; overlapping road rendering passes can blend differently.
- Live controls preview before committing an undo checkpoint; completion occurs on input change/blur, pointer release, or Enter for inline labels. Verified on-disk saving still happens after the committed edit. Do not remove the drive until Saved is visible. Mobile overhaul remains deferred.

### Verification
- 258/258 Node tests passed, including original regression coverage, updated modal-replacement tests, and new midpoint, corner, keyboard, text, and live property transaction checks. All root JS/MJS syntax checks passed, and the three HTML entrypoints have unique IDs.
- Live Chromium/Edge pointer behavior, visual rendering, browser-native color picker behavior, performance on large maps, and physical removable-drive scenarios remain **unverified** because the environment's Chromium executable cannot launch. A Playwright acceptance fixture is included. Use a disposable map before upgrading your production writer folder.

## Install and verify
1. Back up your writer folder; keep a known-good v4.8 application copy.
2. Extract the GitHub Update Only ZIP directly over the **complete v4.8** repository root. Preserve paths; do not upload any writer files. Deploy through your usual GitHub process, hard refresh, confirm 4.8.1.
3. In a disposable map, use B, place two endpoints, Enter, bend midpoint, and test undo/redo. Test F, both house variants, corner resize, scale/rotation/opacity sliders, D inline text, and all single-letter keys. Verify the map saves and reopens. Re-test flash-drive removal on a copy rather than risking production data.

---

# Release History — Character Bookshelf

## v4.8 — World Maps Overhaul

**December 28, 2026 | Base: complete v4.7.6. QA candidate; not deployed.**

### World Maps
- Dedicated vertical, icon-based tool rail with hover labels and keyboard shortcuts: Z Select/Move, C Copy, V Paste, X Delete object, A Pencil, B Roads and Paths, D Text, F Stamps, Q Terrain, W Eraser. Buildings and measuring have their own tools. Existing Ctrl+C/V/D/Z/Y and Ctrl+Shift+Z remain. Text fields suppress tool shortcuts. No map deletion is bound to X.
- Fixed, collapsible inspector on the right; map list on the left; canvas between them. Tool options and object properties no longer appear in a shifting submenu above the canvas. One click selects; drag an object to move it or empty space to pan; double-click opens text editing or geometry/property editing. Properties include dimensions, scale, text size, color, name/notes, road width/style/markings, layer, and rotation with numeric entry and a slider where applicable. Apply commits one change; duplicates are independent.
- Repeat terrain/building placement defaults on, remains on across tool changes, and can be turned off. Pencil, stamp, text tools remain active. Point-to-point roads commit valid paths when changing tools; insufficient points require Finish or explicit Cancel/Esc. Draft point undo is separate from committed map undo; committed changes, manual controls, and completed move gestures have individual checkpoints.
- Editable cubic road segments: select the segment diamond, choose Curve or Straighten, drag the square handles or round anchors; Insert anchor splits a cubic exactly and Remove anchor joins adjacent segments with a straight segment. Auto-smoothed legacy roads retain their appearance until manual segment editing replaces automatic smoothing. Freehand and snap/marking options are retained. Curve control pairs are optional additive fields in existing schema 2, validated and preserved by copying, saving, combining and recovery. Earlier releases will not render manual curves; keep the pre-update backup for rollback.
- Maps > Copy visible area creates a new independent map and new family, with the same owner and calibration, new object IDs, cropped source image (if present), and translated editable annotations. Intersecting objects crossing the boundary remain whole and visually clipped; a conservative object-bound estimate may include some additional off-canvas geometry. It never edits the source map. Missing source image must be re-linked first. A generated source PNG is also downloaded for recovery. Minimum area 100 x 100 map units.
- New map import accepts simple self-contained static SVG and JPEG XL when the browser can decode it. Both are rasterized to a verified PNG, and a PNG copy is downloaded for emergency re-linking. SVG scripts, external resources, external declarations, animation and embedded stylesheets are rejected. JPEG XL has no bundled decoder; unsupported browsers show conversion instructions. Existing PNG, JPEG and WebP handling remains. Converted images are subject to 64 MiB / 35 million pixels / 100–12000 px per side limits.

### Manuscript
- Typography-tolerant Find matches straight and curly double quotes and apostrophes in either direction, even across text nodes. Previous whitespace, invisible formatting and Latin presentation ligature folding remain. Case behavior and exact original highlight offsets remain; periods, question marks, dashes, accents and other punctuation are significant. No manuscript content is changed.

### Scope and data
- Delete icons, gallery, global navigation layout and its January 3 freeze, settings, writer setup, storage and previously verified recovery behavior remain unchanged. Mobile overhaul/performance tuning is deferred. Maps still save to verified writer-folder files with no browser-only fallback. The source-image PNG downloads are local files, not network uploads. No user writer content is packaged.

### Verification
- 245/245 Node checks passed (231 baseline checks including only intentional version assertion updates, plus 14 new tests). New tests cover curves, anchor insertion/removal, rotation, snap, validation, independent region copy, real HTML control IDs, a stubbed map state/undo sequence and full typography-tolerant matching. Root JavaScript/module syntax passed; HTML IDs unique. Live Chromium/Edge rendering, pointer behavior, real file-picker JPEG XL/SVG decoding, and real removable-drive smoke test remain **unverified** because the local browser executable is unavailable. A browser acceptance fixture is included for a working Chromium installation.

---

# Release History — Character Bookshelf

## v4.7.6 — Delete Icon and Manuscript Ligature Hotfix

**December 28, 2026 | Base: complete v4.7.5. QA candidate; not deployed.**

- **Delete controls:** Replace proportional pseudo-element strokes with one shared, fixed-size 14 × 14 CSS-pixel SVG icon, centered by an absolutely positioned, auto-margined box inside each existing button. The symmetric paths cross at the center of the viewBox. Covers, spines, and character cards all use the same markup and stroke; current button dimensions, colors, hover behavior, accessible names, confirmation and Undo are preserved. No layout or navigation redesign.
- **Manuscript Find:** The actual PDF-converted Stern Lake DOCX contains U+FB02 (Latin small ligature fl) in the word “flower,” which confirmed the reason v4.7.5 failed. Normalize the seven Latin presentation ligatures U+FB00–U+FB06 in the search comparison and preserve exact original offsets. The paired source/query variants match; a partial match within one visual ligature highlights the entire single glyph rather than duplicating identical ranges. No rewriting of original manuscript, annotations or additions; punctuation, accents, meaningful joiners and PDF viewer Find are unchanged.
- **Scope:** Keep v4.7.5 gallery spacing and card sizes, portable writer storage, schemas, navigation freeze through January 3, 2027, and current Maps workspace. No writer content or manuscript is included in the packages.
- **Verification:** 231/231 Node checks passed (228 prior coverage, including an updated icon test, plus 3 added), root JS/MJS syntax passed; direct comparison against the exact DOCX paragraph reproduces zero matches in v4.7.5 and one correctly mapped match in v4.7.6. Live browser geometry still needs validation: the local Chromium executable is missing and the separate isolated cloud browser preview was blocked. Source-level vector and offset tests are not substitutes for real Edge QC.

---

# Release History — Character Bookshelf

## v4.7.5 — Gallery and Manuscript Find Hotfix

**December 28, 2026 | Base: complete v4.7.4. QA candidate; not deployed.**

- **Delete controls:** Center the X geometrically in the existing book and character delete buttons, including compact spine view. Retain their click handlers, accessible names, confirmation and undo behavior.
- **All Characters:** Allow the novel title to use the full heading width instead of wrapping a short two-word title into a narrow column. Remove the redundant gallery subtitle from view, reduce vertical spacing, and place sort, count and tag filter on one control row when space permits, wrapping on narrow screens. Card sizes and bookshelf geometry are unchanged.
- **Manuscript Find:** Literal case-insensitive TXT/DOCX search now collapses formatting whitespace and ignores selected invisible formatting characters within each paragraph. A sparse mapping returns highlights to the original text, including across inline markup. Punctuation and meaningful joiners remain significant; previous/next and the 10,000-result cap remain. No manuscript bytes, annotations, notes, or placed additions are modified. Native PDF Find is unchanged. The exact source of the reported Stern Lake mismatch could not be inspected; the visible phrase was tested with synthetic nonbreaking-space and other formatting variants.
- **Scope:** No navigation, Maps, Character Tree, writer storage, portable preferences, or schema changes. The navigation freeze through January 3, 2027 remains; the major map editor redesign is deferred.
- **Verification:** 228 Node checks passed (219 inherited + 9 new). Root JavaScript syntax passed. Browser acceptance was attempted but Chromium's executable is missing; rendered UI and the exact manuscript remain for Aaron’s real-device QC.

---

# Release History — Character Bookshelf

## v4.7.4 — Workspace Maintenance Patch

**December 28, 2026 | Base: complete v4.7.3. QA candidate; not deployed.**

- **World Maps:** Group the sidebar by owning novel or series, not map family. Double-click an existing text label in navigation mode to edit its text, size (1–512 map units) and color; a changed label produces one undo checkpoint and uses the existing map save/recovery path. Copies and annotations remain independent.
- **Novel Notes:** Optional subject lines and up/down ordering. Both persist in the existing novel note JSON; other unsaved note drafts survive reorder/save within the open workspace. Subjects appear in library search, pin listings, and binder export; binder notes follow the saved display order. No mandatory migration.
- **All Characters and Character Tree:** Reduce gallery heading and import-zone spacing without changing card sizes. The adaptive connections panel stacks below the tree under 1800 CSS pixels, preserving the graph canvas and the existing wide side-panel behavior.
- **Timeline:** Optional links to other events within the same novel. The selected event's Standard detail panel shows linked events; a link outside the active filters opens its editor. Removing an event removes inbound links in the same undoable write. Linked names appear in binder exports. Calendar visibility is saved individually for novels in the verified portable writer setup; the existing global preference supplies the default where no override exists.
- **Manuscript:** Dedicated literal, case-insensitive Find for TXT/DOCX reader content and placed additions, including matches spanning inline markup, with counts, previous/next controls and non-destructive highlights on supported browsers. To keep common single-character searches bounded, the first 10,000 matches are shown and larger results marked with a plus. Native PDFs continue to use their viewer's own Find feature.
- **Scope:** No global navigation redesign, no storage-limit changes, no new image decoding formats, and no major map-editor redesign. SVG/JPEG XL import, zoomed-area extraction and the revised map tool layout, asset editing, road shaping and undo reliability are deferred to dedicated work. Mobile layout/performance remains deferred. Navigation freeze through January 3, 2027 is preserved.
- **Verification:** 219 Node checks passed (211 inherited + 8 new); all root scripts passed syntax checks. Browser acceptance was attempted but the installed Chromium launcher has no executable. Real layout, pointer interactions, physical flash drive and Edge testing remain for Aaron's QC.

---

# Release History — Character Bookshelf

## v4.7.3 — Storage Disconnect Hotfix

**December 20, 2026 | Base: complete v4.7.2. QA candidate; not deployed.**

- Restores the storage recovery prompt after selected library storage becomes unavailable, including when idle on the bookshelf. The supported desktop browser checks the required library manifest every three seconds while visible, and immediately on focus/visibility return or failed navigation/save. It reads the manifest bytes without scanning the library, requesting permissions, or writing files. Slow reads are treated as unavailable after eight seconds; this is not proof of physical removal.
- A confirmed incident keeps the original folder handle, available RAM snapshot and pending edits, displays a persistent storage warning, and reuses the existing **Storage recovery** dialog. Reconnect and choose **Try original location again**, or choose **Choose new location** to make an independent verified copy. Closing the warning temporarily does not clear the incident; attempting ordinary navigation, Refresh view or changing folders opens recovery again.
- A successful idle read cannot silently clear a detected incident; the explicit original-location retry checks access, flushes/verifies pending writes and reloads the current view. A failed retry retains the warning. No automatic destination change, new library creation, or fallback to browser-only storage. A late result for a previously selected root cannot flag a new library.
- Core writes and navigation are guarded while the incident is active. The existing map guard still requires finishing/recovering an open dirty map before switching libraries. Source manuscript and map image files remain excluded from volatile recovery; an incomplete snapshot is not a full backup.
- No data schema, storage limits, appearance, dimensions, or navigation layout changes. Navigation freeze through January 3, 2027 remains in effect. Per-novel Show Calendar and mobile layout/performance work are deferred.
- **Verification:** 211 Node checks passed (196 inherited + 15 dedicated recovery checks); browser acceptance attempted but Chromium is unavailable. Actual USB removal in Edge must be confirmed on a disposable copy before relying on this build for writing.

---


## v4.7 - Writing Workspace Expansion (QA candidate)

**December 20, 2026 | Base: complete v4.6.6 Portable Writer Setup.**

- **Combined workspace:** open a novel's Manuscript and choose Side by side from the top toolbar. The existing manuscript reader and existing Writing Desk share one workspace. Reader and Writing Desk remain available independently. Settings > Workspace Preferences > Manuscript lets the writer opt in to the combined default; it is off until selected. The standard Reader remains the default. Draft content, source, highlights, chapter markers, additions, notes, downloads and recovery remain on the existing save paths. On narrower displays the panes stack; on larger displays drag the divider or use its arrow keys/Home/End; Equal widths restores 50/50. The split is limited to 35–65%. The Panels menu permits Contents, Character mentions, Chapter Manager and Manuscript notes independently. Focus mode still has an explicit exit. No object geometry changes to books or character cards.
- **Appearance:** Settings > Appearance offers Dark (default), Light and Use system setting. This changes the application chrome, including the map workspace; book covers, portraits, manuscript paper and map/tree artwork retain their appearance. Light mode is a new option, not a replacement for the original design.
- **Binder Export:** available from a novel's context toolbar (including the More menu), Settings > Import & Export when a novel is open, or a novel-specific export pin. Choose Word or PDF and the sections to include: character profiles with linked relationships, timeline events, novel notes, manuscript notes, chapter markers/highlight notes, desk draft and added manuscript passages. Default: the first four only. Draft/additions require explicit opt-in each time; selected passage/anchor excerpts may be included with notes/markings. Sections can start on new pages. The output is a text reference document for one novel, not a restore/transfer backup. No maps, portraits, cover art, full source manuscript, series notes, or draft history are included. No generated content or inferred dates. Word limit 2.5 million characters, PDF limit 300,000; select fewer sections if exceeded. A failed flush or changed writer/novel prevents export.
- **Storage contract:** existing writer-folder setup continues saving pins, groups and writer workspace preferences. The new default combined mode and four panel visibility options are part of that verified setup file and travel with the flash drive. Display theme and split width are browser/device-local, as are existing adaptive layout and font-size preferences; Binder section choices are transient. No new file for story content and no new schema for manuscript/draft or writer setup. A v4.6.6 build will not understand all new preferences or the new Binder pin; retain an independent backup and don't edit the same setup with an older version. Use one active CB instance, close the app and safely eject the flash drive before moving. No multi-window, snapping, cloud storage, or integrated AI.
- **Upgrade:** make a separate full-library backup before applying the update-only ZIP over v4.6.6. Refresh and confirm 4.7. The original author confirmed the v4.6.6 portability correction worked; 4.7 preserves that mechanism. Automated checks: 174 passed (164 inherited + 10 new); browser acceptance was attempted but unavailable due to the missing Chromium binary. Physical USB and visual acceptance for this build remain outstanding. Not deployed.

## v4.6.6 - Portable Writer Setup (hotfix QA candidate)

**December 20, 2026 | Base: complete v4.6.5.**

**Correction:** Quick Access pins and groups were stored only in the browser, contrary to the intended portable workflow. The writer folder now owns the setup in `character-bookshelf-writer-setup.json`. This is writer-level reference and preference data; no novel, character, manuscript, timeline, or map content schema changes.

- **Portable:** all pins, group names/membership/order, recent-item types, counts, visibility and scope, toolbar pin visibility, default/per-novel landing and last workspace, last opened novel, profile/tree/reader/desk workspace options (except font size), calendar visibility, hourly interval, and bookshelf cover/spine presentation. Writer/library isolation comes from the selected writer folder. The folder or writer ZIP can be moved/restored under a new writer ID while keeping its references to that writer's preserved novel/item IDs.
- **Device/session only:** adaptive layout, reader and desk font sizes, default/last writer startup and route, backup reminders, reader position, temporary profile-section and group expansion. Group expansion starts collapsed on reload. This release does not introduce light mode, combined manuscript/desk, or multi-window.
- **Migration:** before upgrading, back up your entire library. Open v4.6.6 on the original computer, browser profile and site origin that contain the old pins, select the same library and open the writer. If there is no setup file and meaningful prior browser setup exists, v4.6.6 automatically migrates its order/groups/preferences and verifies the file read-back. The legacy browser records remain intact; a browser-local marker is set only after verified migration. Browsing without meaningful old setup does not create an empty file. If the drive already contains a setup, that file wins: Manage pins offers Import previous setup, appending missing references without duplicating or moving current pins, and optionally restoring previous workspace settings. Confirm that Manage pins says Writer setup saved to your folder before moving the drive. Never clear the old browser data before verification.
- **Write safeguards:** one serialized setup-file write queue per attached writer; pin changes are published after success and exact byte read-back; duplicate clicks while a write is pending are rejected rather than applied over stale layouts. Compare original disk bytes before writing; reject malformed or externally modified setup files, report failures, retain the previous confirmed state when possible, and require Refresh view before retrying. No simultaneous editing guarantee: still use one active instance and safely eject the drive. Physical disconnects or post-close verification failures may need inspection, and failed changes are not represented as saved.
- **Backups:** existing writer ZIP and full library backup already recursively include writer files; backup and ordinary navigation wait for the active setup write queue. Verified setup bytes join the RAM recovery snapshot. An older version ignores the setup file and may still read its old local pins; it does not understand newly portable preferences. Keep v4.6.5 available for rollback, but do not use it to edit this setup.
- **Scope:** no UI redesign, no new story features, no integrated AI, no changes to content Undo. Actual storage migration is performed by the app at the user's own computer, not by the build process.

**QA:** 164 automated checks passed (147 inherited, 17 new), zero failures or skips. New tests use two simulated browser profiles and disposable file-system handles, not physical flash drives. Browser acceptance attempted; Chromium executable missing, zero browser checks completed. Production syntax, HTML IDs/local asset paths, and release overlay verified. Chief QA must confirm the actual original-browser migration and second-computer load. Not deployed.

## v4.6.5 - Quick Access Refinements (QA candidate)

**December 19, 2026 | Base: complete v4.6.4.**

- **Recent cards:** uniform card heights, compact single-line month/day and time without seconds, clipped long labels with full-text tooltips, and unchanged small upper-right pin controls. The complete saved timestamp remains available on hover.
- **Pin novel:** in Manage pins, select a novel and choose **Pin all workspaces** for independent shortcuts to All Characters, Character Tree, Timeline, Manuscript, Writing Desk, Novel Notes, and World Maps. **Pin as group** collects those seven direct shortcuts into one expandable shortcut group. Already-pinned targets are reused rather than duplicated; selecting independent mode moves those novel workspaces out of groups. Other pins are retained.
- **Custom groups:** create a named group by selecting existing pins from any novel or series. Rename groups; reorder groups and members with the arrow buttons or drag-and-drop; move pins to another group or Ungrouped using the manager selector. Drop a pin in the center of a group header to add it; drop at the edges to position it outside the group; drop on another member to order it inside that group. Ungroup preserves all member shortcuts in order. Unpin group asks before removing its shortcuts; it does not delete content.
- **Shared ordering:** the bookshelf and optional workspace toolbar menu use the same group and member order. Groups start collapsed and can be expanded independently in each surface during the session. Each independent pin opens its explicit target immediately. A group counts as one visible bookshelf shortcut; expanded groups show all members. The default visible limit is now 12 for new/default preferences; existing explicitly stored limits are respected. Settings > Quick Access permits 3, 6, 12, 24, 48 or All. Show all sets the limit to All. Total pin cap remains 100.
- **Storage:** no story-data schema migration, no edits to book dimensions or other workspaces, no changes to content Undo, no automatic exports. The original writer/library-scoped flat pin reference array is preserved for backward compatibility; a separate local group metadata record contains only group IDs, names and reference keys. Missing/duplicate memberships are reconciled against the original flat references. Groups are device/browser-local preferences, not portable library backups.

**QA:** 147 automated Node tests passed (135 inherited, 12 new), zero failures or skips. Production syntax, HTML IDs, asset paths and ZIP overlay checked. Browser acceptance attempted; Chromium runtime executable missing, so visual appearance, real drag-and-drop and browser interactions remain unverified. Test first on a disposable library copy. No live deployment.

## v4.6.4 - Navigation & Quick Access (QA candidate)

**December 19, 2026 | Base: complete v4.6.3.**

- **Compact pins:** single-line shortcuts in a wrapping bookshelf strip instead of large cards. Recent cards keep their information with 13 px pushpin toggles inside the top-right corner. Filled means pinned. Only one Manage pins control is shown, in whichever Quick Access section is visible. Drag shortcuts before/after one another; Manage pins retains accessible up/down ordering. New pins append to the same reference collection; pin operations never enter content Undo.
- **Global Quick Access:** optional Pinned items dropdown in every writer workspace except the bookshelf. It lists the complete pin collection in its saved order, including pins beyond the bookshelf's configured visible limit. Pin an entire novel workspace (All Characters, Character Tree, Timeline, Manuscript, Writing Desk, Novel Notes, World Maps), a record or an export. Existing reader and desk references remain compatible. You can also pin the active workspace/profile/series from the dropdown. Cross-novel targets are explicit and retain existing save and export safeguards.
- **Novel landing:** Settings > Workspace Preferences > Default novel workspace. All Characters remains the factory default. Choose any novel workspace or Last opened workspace. Optional per-novel override uses the active writer's novel selector. Last-opened remembers supported workspace routes (not individual profiles or records) per novel. Ordinary book openings use this preference; direct workspace/item/export pins and internal refresh/recovery routes bypass it. These options live in the browser, not portable novel data.
- **Context-aware global toolbar:** existing primary workspace action handlers are surfaced in the fixed top toolbar, with a Workspace selector, responsive More menu, and persistent search/refresh/undo/settings. Important action stays accessible on narrower windows; remaining actions use More. Source controls stay in DOM for their original behavior; duplicate action groups are hidden. Breadcrumbs, local filters, canvas controls and the series linking form stay in context. Timeline Add Event remains within view in the fixed toolbar; visual export also remains available in timeline fullscreen.
- **World Maps:** parent toolbar provides Back, New Map, Duplicate Map, Export and existing project file/recovery actions. Local drawing controls and map/object tools remain on canvas. Embedded map Undo uses map history (not the underlying novel's undo). Refresh reopens the same owner/selected map when safe. Navigation cannot bypass a pending load, unsaved/active drawing, write or open map dialog. Standalone map editor keeps its original header.

**QA:** 135 automated Node checks passed, zero failures/skips (124 inherited, 11 new). Production syntax, HTML IDs/local asset references and archives verified. A new browser acceptance suite was attempted but Chromium's binary is missing, so actual visual layout, drag/drop, native file pickers, iframe and interaction acceptance remain outstanding. Use a disposable library copy first. No forced schema migration or live data changes; browser-local navigation and pins are not portable library backups. Combined Manuscript/Writing Desk and multi-window remain deferred.

## v4.6.3 — Quick Access & Workspace Refinements (QA candidate)

**December 19, 2026 | Base: complete v4.6.2.**

- **Options first:** Settings has independent Back navigation, header spacing, granular Workspace Preferences and scoped Restore defaults. Adjust Quick Access item types, visible counts, dates and library/novel scope; default character sort and section expansion; calendar/hourly interval and event details; tree minimap/legend; manuscript reader font and reference/mentions panels; Writing Desk font and initial focus. Switch writer, backups, storage/recovery and Change folder now live in Settings, leaving essential header controls.
- **Quick Access:** Recent and Pinned items are independently selectable. Pin characters, books, series, novel/series notes, maps, manuscripts, timeline events, Writing Desk, and export shortcuts via Manage pins or recent cards. Reorder/remove pins; unavailable references remain removable. Export shortcuts open existing options or require confirmation before direct exports. Pins are reference IDs scoped by library identity and writer; preferences live in this browser. Recent activity uses saved timestamps; legacy entries without dates can still be pinned. The active/last-opened novel scope is remembered locally. No story content or signature ink is saved in preferences.
- **Smart workspace:** original cover and spine dimensions are fixed against flex shrink, still using the narrow bookshelf; character cards retain their original proportions. Character Builder returns to stacked sections; short fields can sit together and long text has space. Expanded Timeline displays selected event date/time/duration, characters and notes read-only on the right. Edit opens the existing centered modal; panel can be disabled. Floating Add Event remains. 
- **World Maps:** a dark loading surface holds the iframe until its ready signal (or fallback timeout). The visible Duplicate map action copies the current map within its owner, including independent annotation and sticker objects and a separate verified base-image file if present. Existing cross-book/series copy stays available. No previous revision history is copied.
- **Manuscript:** Chapter Manager & Highlighter now precedes Manuscript Notes.
- **About:** application information and resource links, no promotional tagline. Existing seven-tap signature and Save JPEG are retained.

**QA:** 124 automated Node checks passed, zero failures. Production syntax, HTML IDs, local assets and release overlay verified. Actual browser suite could not launch because Chromium's executable is missing; visual sizing, interaction, and the flash fix require Chief QA acceptance. Preserve full pre-update library backup and v4.6.2 application. No multi-window or combined Manuscript/Writing Desk changes.

## v4.6.2 — Workspace Refinements & Series (QA candidate)

**December 19, 2026 | Base: complete v4.6.1, confirmed deployed by Aaron.**

- **Smart layouts:** expand the workspace, not the objects. Expanded All Characters uses fixed classic-width cards. Bookshelf retains the narrow furniture view and fixed cover/spine geometry, wrapping rows. Character Builder places existing sections side by side at sufficient width while retaining familiar field sizes; Standard stays single-column. Expanded Character Tree puts Edit connections beside the canvas, with a hide/show control. Canvas positions remain unchanged.
- **Timeline:** expanded List uses the right-hand detail area for the existing Add/Edit Event dialog; it remains modal so pending edits retain existing save/cancel safeguards. Standard still uses the original centered dialog. Existing calendar, floating Add Event, date precision, Undo, and editing logic are retained.
- **Settings:** independent Back navigation with General, Writer Profiles, Appearance, Workspace Preferences, Import & Export, Data & Storage and About submenus. Switch writer and existing novel/backup transfer options are accessible. Default Writer Profile, last-used writer, or always show selection apply AFTER the user connects a library. Startup preferences are local to this browser and keyed by library creation identity; missing profiles fall back safely. No automatic permission requests or portable settings file.
- **Series:** optional per-book relationships (Main story, Prequel, Sequel, Companion piece, Spin-off, Parallel story, Standalone, Custom), optionally related to another linked book. Reading order stays independent. Compact collapsible Copy character reuses original independent-copy logic. Series Notes add/edit/delete with explicit save, stored at the series level.
- **Shared Timeline:** book/character/year/day filters, calendar that browses independently and applies calendar day or month only on selection, color key per source book, List, Hourly and Chronology Map. Events are read-only projections of source novels, with qualified transient IDs. Clicking opens the original novel event. Story days are book-specific, not shared across books; choose one book to use those days. Freeform and month-only events never receive an invented exact date. Calendar markers include overnight continuations. Shared visuals reuse the original visual renderer; no shared-event creation or independent editing.
- **Private extra:** Settings > About version, seven clicks. Portrait title page and one **Save** button download a JPEG of title, author and current ink. No automatic signature storage or library write. Next/Clear/Close clears session ink.

**Compatibility:** Optional `roles` and `notes` on existing version-1 writer series records; no forced migration. Full writer and library backups carry them; standalone novel JSON/ZIP includes only that novel's relationship type, not series notes or cross-book targets. Deleting a series removes its metadata and notes, not novels. Unlinking retains notes and unrelated relationships. Older builds can discard new optional series fields on editing: keep a pre-update backup and do not edit these new series records in older versions. Existing storage, recovery, manuscript, novel, profile and timeline files retain their save paths. Single-instance only. Combined Manuscript/Writing Desk, multi-window, and Glass UI remain deferred.

**QA:** 115/115 fresh Node checks (107 inherited, 8 new). Four inherited version/layout expectations updated. Production scripts syntax and HTML IDs/asset references checked. Simulated storage, series projection/rendering, writer preference isolation, and JPEG composition verified. Browser acceptance is outstanding: Chromium executable missing; zero browser checks completed. Chief QA should test actual Edge/Chrome on a disposable writer copy before using live data.

## v4.6.1 — Smart Workspaces & Settings (QA candidate)

**December 19, 2026 | Base: complete v4.6, deployed and confirmed by Chief QA.**

- **Adaptive layout, not just width:** Automatic uses expanded layouts at 2200 CSS viewport pixels or wider. Standard retains the familiar layout; Expanded can be chosen at 1800 CSS pixels or wider, with safe fallback below that. The choice applies per browser/device, not physical monitor ratio. The bookshelf retains its existing narrow shelf proportions. Character Tree and World Maps were accepted as canvases and are not changed.
- **All Characters:** widened gallery with more cards per row, without oversized cards. **Character Builder:** existing section and field nodes rearrange into more columns, with larger multi-line fields. **Manuscript:** on wide windows the existing manuscript notes, chapter manager and highlighter occupy adjacent space; the document stays readable and all existing IDs and source/sidecar paths are retained. Writing Desk standalone remains, with comfortable text width; Focus Mode is unchanged. Novel notes use an adaptive grid, and series/search receive comfortable expanded bounds.
- **Timeline:** calendar starts visible unless the user previously chose to hide it. Browse begins at the earliest explicitly dated/month-only event, otherwise January of the earliest valid story year; if no valid calendar year exists, choose one. Browsing the calendar does not change the list's selected date, month or year. Choose an exact day or View month to filter; All events clears date filters while preserving browse position. Year/month-only and relative events remain in their original records. On expanded List, select a card to see full event details in a third panel; Edit event opens the original editor. Standard retains direct click-to-edit. Hourly/Chronology Map canvases, single floating Add Event and verified saves/Undo unchanged.
- **Settings:** topbar gear opens Application Settings. Local browser preferences: automatic/standard/expanded, default bookshelf covers/spines (current writer plus fallback for writers without a preference), calendar visibility and default hourly interval. Inline calendar visibility is remembered. Existing storage/recovery and release history/tutorial links are exposed. Reset restores defaults; if browser storage is blocked, changes remain available for the session. No portable preference file or novel-specific settings are introduced yet. Browser local storage is per browser profile and origin.
- **Hidden author-signature simulator:** signature practice only, randomly selects a real title from the current writer's collection, avoids immediate repeats when possible, and accepts mouse/touch/stylus. Ink remains in memory, clears on Next book/Clear/Close, and never becomes part of a novel, backup or persisted preferences. With no book, a neutral placeholder is shown. The hidden activation is not exposed in the application release notes. No data modifications or external calls.

**Compatibility:** No schema migration or new dependencies. All changes remain single-instance. Existing writer/novel files, timeline precision, manuscript sidecars, original source and verified save/Undo paths are preserved. New preferences are separate and noncritical. The optional combined Manuscript + Writing Desk experience is explicitly planned for **v4.6.2**, not implemented here. Independent multi-window, docking and Glass UI remain separate.

**QA:** 107 passing Node checks (97 inherited, 10 added); five inherited expectations updated for version and approved default-calendar behavior. Production scripts tested in VM/synthetic DOM, simulated file handles, and mocked canvas. Existing browser Timeline test expanded to exercise real ultrawide geometry, calendar browse, settings, seven taps, pointer ink and no file writes. Browser launch failed due to missing Chromium binary; zero browser checks completed. Desktop/mobile appearance, actual touch/stylus input, live Edge, physical USB and deployment require Chief QA acceptance. Review QA_REPORT.pdf and test with a disposable library before use. Retain v4.6 and a pre-update backup.

## v4.6 — Timeline Workspace & Adaptive Scaling (QA candidate)

**December 19, 2026 | Base: complete v4.5.11, confirmed as Aaron's deployed version.**

- **Standard** combines the list and hourly day layouts in one workspace. Shared date controls navigate all years, a selected year, month and exact day, or numbered story days. Hourly is available only for an exact calendar or story day. Character filters, optional character lanes, time intervals and original event editing are retained.
- Optional **Month Calendar** marks exact event dates and overnight continuations. Events can be year-only, month-only, exact-day, numbered story-day, or relative/undated. Month-only events appear under Unspecified day, not on an invented calendar date. Freeform date text remains supported.
- **Chronology Map** replaces Timeline Graph: use it for the broad order and distance between story events across years, with chronological or evenly spaced markers, not as a daily planner. Month-only events use a month-range marker. Zoom, pan, Full screen and SVG export remain.
- One floating **Add Event** stays accessible while scrolling and prefills only the selected precision. The existing event editor, verified save, Undo and recovery paths are retained. Filtered manual reordering preserves the relative order of unrelated events.
- **Adaptive scaling:** Timeline and Character Tree canvases now expand to use available workspace width, supporting ultrawide displays without automatically enlarging cards or changing saved tree positions. Wide hourly tracks use spare space. Narrow layouts retain scrollable canvases and stack the optional calendar. The maps workspace retains its existing responsive viewport. Bookshelf, character forms, reader/manuscript, notes and Writing Desk keep their existing comfortable widths.
- No multi-window, docking, Windows snapping, Binder Export, or Glass UI in this release. Multi-window remains independent development; no version number assigned here. The app remains user-controlled and non-AI.

**Compatibility:** Additive optional `timing.dayType: "month"` and `timing.month: "YYYY-MM"`; timeline schema version remains 1. No forced migration, automatic date assignment, new dependencies, or live library modification. Do not edit new month-only events using v4.5.11 or earlier; older editors do not understand the new precision. Export/back up the complete library before trying this build and keep v4.5.11.

**QA:** 97 fresh Node checks passed (73 inherited, 24 focused on v4.6), including simulated storage, failed-write recovery, Undo, partial precision, filters, calendar markers, legacy metadata, SVG projection and adaptive geometry. Two prior Node version assertions and two browser version assertions were updated, and the Timeline browser suite was adapted for shared controls and real ultrawide viewport checks. The Chromium launch was attempted but failed because its executable is missing; no browser tests completed. Real desktop/mobile geometry, live Edge, physical USB behavior, and live deployment remain unverified. See current QA report for acceptance steps before using live data.

## v4.5.11 — Character Profile & Parent-Link Hotfix (QA candidate)

**December 16, 2026 | Base: complete v4.5.10.** Add the optional free-text **Hometown / Place of Origin** field to Basic Information for new and existing character sheets, stored as `basic.hometown`. Existing profiles without the field display it blank and are not migrated on open. Reviewed character JSON imports, search, profile export section models and revision comparisons use the field. Absence in an import is not a deletion.

The existing Character Tree child-to-both-parents workflow now supports **Ex-spouse** as well as **Spouse / partner**. Drag a child onto the junction dot and confirm. Only missing explicit parent links are saved; existing conflicting relationships are rejected, and no relationship between the adults is altered. Confirmed children can share a branch under an ex-spouse pair, retaining the ex-spouse label and color. Current spouse pairs retain priority if the same parental links could be grouped in more than one branch. The separate Ex-partner type is unchanged. Undo continues to use the existing verified relationship save path. No required migration or new dependency. Existing v4.5.10 timeline fixes remain intact. v4.6 and Binder Export are out of scope.

**QA:** 73 passing Node checks (65 inherited, 8 added), including production-script VM tests for optional legacy fields, reviewed JSON, search and export models, verified simulated relationship writes, failure restoration and undo. JavaScript syntax and ZIP integrity checked. Two existing Node version assertions and two browser version assertions updated for v4.5.11. The initial Node run failed only two stale version assertions, then passed after updating them. Three Chromium suites were attempted but could not launch because the browser binary is missing; UI drag/drop, actual PDF/DOCX output, desktop/mobile rendering, live deployment and physical USB behavior remain unverified. New browser test scripts are included for later execution. Retain v4.5.10 and a pre-update library backup.

## v4.5.10 — Timeline Full-Screen & Export Defaults (QA candidate)

**December 13, 2026 | Base: complete v4.5.9.** Chief QA reported that the Hourly Timeline Full screen button did not expand the workspace. The actual host class was `timelineVisual`, while full-screen CSS targeted `tlVisual`. Correct the selectors, expand the in-app panel to the browser viewport, and rerender on entry/exit using the existing timeline state. Preserve day, interval, zoom, character filter and selected lanes; retain scroll offsets where the new viewport permits. Escape and the Exit full screen button close the view; event dialogs remain accessible. Graph uses the same fixed path. Standard Timeline and Character Creator controls are unchanged. This is in-app full screen, not operating-system full screen.

The existing **Page breaks (Word / PDF)** label is retained. Page breaks start unchecked for each newly opened Download Manuscript session (Extended and Custom); the user can still explicitly enable them. Other export defaults and the original manuscript are unchanged. No storage/schema changes or new dependencies. Browser cache-busting URLs updated for changed runtime assets.

**QA:** 165 fresh passing checks: 65 Node regression, 52 Timeline browser checks and 48 manuscript browser checks. Actual viewport geometry, enlarged canvas viewport, retained lanes/settings, Escape and button exit, and editing in expanded mode verified. Default DOCX has no forced page-break markup; default short PDF fits on one page; explicit opt-in still generates Word and PDF page breaks. New download session resets the checkbox. Tests use injected production HTML/CSS/JS in isolated Chromium, simulated storage and, where required, a test SHA-256 bridge. First Node run had two outdated version assertions, corrected and rerun successfully. Historical Timeline and ZIP-transfer version assertions updated; ZIP-transfer suite not rerun. Existing page-break test now explicitly opts in. Earlier full-screen check only examined a state class; strengthened to check actual geometry. Live Edge, physical USB, full standalone and unrelated browser suites not tested. Keep v4.5.9 and a pre-update library backup for rollback.

**Roadmap:** v4.6 Multi-Window Workspace; v4.7 docking and ultrawide; v4.8 tentative Glass UI. No multi-window implementation in this hotfix.

## v4.5.9 — Direct Novel JSON Import & Export (QA candidate)

**December 13, 2026 | Base: complete v4.5.8 release.** The existing Import novel button accepts `.json` and `.zip` files. Choose the original `4.5.7.json` directly from Claire’s bookshelf, review and confirm. No manual compression or separate writer is necessary. On a novel’s character collection page, Export novel offers Download ZIP and Download JSON. Whole-writer backup/restore remains ZIP-only and unchanged.

Both formats share the existing selected-novel validation, duplicate checks, destination verification, rollback and recovery registration. JSON imports use a versioned bundle with a file manifest and safe paths; canonical exports preserve file bytes as UTF-8 strings or base64 and include CRC-32 per entry for accidental corruption detection. The earlier `character-bookshelf-qa-novel-bundle` version 1 is supported, including structured JSON objects, which are serialized to UTF-8 on import. That legacy format has no per-entry CRC. The source file is not modified. Arbitrary JSON and generic compressed ZIPs are not supported. JSON is limited to 48 MiB decoded payload and 64 MiB encoded file, with the existing file-count limit; use the existing ZIP option for larger novels. Actual maximum-size testing is outstanding. No change to persistent library schemas, map identities policy, separate writer restores, or original-manuscript protection.

**QA:** 143 freshly passed checks: 65 Node, 20 focused JSON browser checks, 30 existing ZIP transfer browser checks, 28 recovery browser checks. The original supplied JSON imported into a disposable Claire bookshelf; existing unrelated files stayed unchanged. Tests covered cancellation, duplicate rejection, rollback of a failed map-index write, invalid data and checksum rejection, direct JSON download, byte-preserving export/reimport, existing ZIP transfer and recovery. Two existing version-only assertions were updated to 4.5.9; other assertions retained. Browser tests use isolated Chromium, injected application scripts, simulated directory handles and a test-only SHA-256 bridge. No live Edge, physical USB, maximum-size, multi-window concurrency, standalone executable or unrelated workspace browser regression testing was performed. Retain the source and pre-update library backup. Use the GitHub Update Only package over complete v4.5.8.

**Roadmap:** v4.6 Multi-Window Workspace; v4.7 docking and ultrawide; v4.8 tentative Glass UI. No coding for these planned features in this release.

## v4.5.8 — Novel Import & Export (QA candidate)

**December 13, 2026 | Base: complete v4.5.7 release.** A writer can now add a selected novel to an existing bookshelf rather than restoring an entire writer as a new profile. On the destination bookshelf choose **Import novel**, select an app-generated ZIP, review the book, and confirm. A writer backup containing multiple books offers a book selector. The existing writer-restore preview also offers **Import a novel instead** when a writer is selected. Whole-writer backup and separate restoration remain available. On the book's character collection page, **Export novel ZIP** creates a portable one-book package.

- Transfer all files inside the chosen novel folder, including profiles, portraits, cover, tree, timeline, notes, character revisions, the imported manuscript, markings, additions, Writing Desk and persistent Undo. The original manuscript and novel payload bytes are preserved; the novel's folder metadata is adjusted to its new location.
- Indexed novel maps, their linked source images and matching map revisions travel with the book. If the source belongs to a series, create an independent series containing only the imported book and copy its series-scoped maps. Map and series IDs are newly allocated to avoid coupling them to existing writer-level data. Existing series and map records are retained, not merged into the imported series. Other novels and unrelated maps are excluded.
- Reject duplicate novel title or ID, conflicting/unsafe paths, corrupted ZIP entries, missing required reference files and invalid supported metadata. Preserve a fresh folder name rather than reusing a populated directory. Read and compare bytes before writes, verify every written file and publish novel.json last. On a detected failure, attempt to roll back only this import's changes; if the destination has changed or becomes inaccessible, report incomplete rollback and retain the source ZIP. Empty staging folders may remain. Successful imports update existing RAM recovery bookkeeping; ordinary recovery exclusions still apply.
- Package format deliberately reuses the app's existing uncompressed writer-backup ZIP container, with a novelPackage flag for one-book exports. A standalone JSON or generic compressed ZIP is not a novel package. Existing 512 MiB / 30,000-file limits apply. No persistent schema migration and no remote service. Cross-tab or cross-computer concurrency and crash-atomic multi-file commits remain outside this release; perform transfers with only one editing window open. Unindexed/orphan map files and unrelated writer metadata are not copied.

**QA:** 123 fresh passing checks (65 Node regression, 30 focused novel-transfer Chromium checks, 28 emergency recovery Chromium checks). The exact prior 4.5.7 QA writer backup was imported into a disposable simulated Claire bookshelf. Existing novel, map and other writer files were byte-for-byte unchanged; writer-level series/map indexes gained only the imported records. Tests also covered cancellation, duplicate protection, a failed shared-index write and corrupt final novel readback with rollback, one-book export and reimport, multi-book selection, map image and revision transfer, unsafe paths and corrupt ZIP rejection, and separate writer restoration. Browser navigation is blocked by the QA environment; tests inject the production scripts, use simulated storage handles and a test-only SHA-256 bridge, and exercise the production map validator through a data-URL module. Live deployment, native File System Access, physical drive failure, multi-tab conflicts, large libraries, mobile and standalone acceptance remain outstanding. Unrelated workspace suites were not rerun. Retain v4.5.7 and back up before installing; use the GitHub Update Only ZIP over the full v4.5.7 release.

**Roadmap:** v4.6 Multi-Window Workspace; v4.7 two-workspace docking and adaptive ultrawide layouts; v4.8 tentative Glass UI. No implementation of these features in this release.

## v4.5.7 — Character Tree PNG Quality Hotfix (QA candidate)

**December 13, 2026 | Base: complete v4.5.6 release.** Chief QA reported poor PNG quality but approved Character Tree PDF. PNG alone now uses a separate vector-to-raster presentation path: crop unused outer margins, retain the original relative card positions and routing, keep names/roles within cards, and wrap the complete relationship list into up to three columns. Render at up to 3x intrinsic vector resolution, limited to 8,192 pixels per side and 24 million pixels total. Oversized diagrams can still be reduced; the download toast reports dimensions and warns when below 1x. Very long card text is abbreviated (names use up to two lines); relationship entries wrap. All characters, including collapsed group members, remain included. As before, this is an expanded schematic rather than a screenshot; portraits, group frames and UI chrome are not added. No new dependencies, schema changes, or library writes beyond the existing pre-export flush. Existing PDF source and raster functions are unchanged.

**QA:** 157 passing checks freshly executed (65 Node, 18 PNG-specific, 26 Character Tree, 21 profiles, 27 existing PDF/UI). Disposable Chromium harness; the tested PNG changed from 2680 x 2010 to 3108 x 1992 with less dead space and three-column legend. A fixture with distant nodes also generated a bounded PNG. The PDF from the same fixture was byte-for-byte identical to the legacy PDF path. Prior visual version assertions were updated only for the app version; unchanged map resource versions remain at 4.5.6. Other browser suites were not rerun. Actual reported PNG was not provided, so acceptance of the user's real tree remains outstanding; no live Edge, physical USB or standalone testing claimed. Retain v4.5.6 and back up before deployment.

**Roadmap:** v4.6 Multi-Window Workspace (synchronization, safe saves and recovery); v4.7 two-workspace Docking and adaptive Ultrawide support (constrain text-heavy layouts; expand canvas-based workspaces); v4.8 tentative Glass UI. These are planning only.

## v4.5.6 — Direct PDF Export & Interface Refinements (QA candidate)

**December 13, 2026 | Base: complete v4.5.5 release.** PDF actions now download real `.pdf` files locally, with no print dialog, intermediate HTML or new tab. Existing PDF viewing is unchanged.

- Profile and whole-novel character collection PDF: paginated text and available portraits.
- Character Tree and World Maps: full graphic rendered onto a PDF page. Raster resolution is bounded to browser-safe limits; SVG remains available for scalable map art. Tree PNG and map PNG/SVG remain unchanged.
- Annotated manuscript PDF: original reference text with inline notes at matched passages and an appendix for notes requiring review. Native PDF sources continue to produce a notes-only report, with page references. Original source download remains byte-for-byte unchanged. For added writing, use Custom Export with Writing Desk additions and notes selected.
- Custom / Extended export: genuine PDF option replaces the print-oriented HTML option; Word and TXT remain. Chapter headings, page breaks, highlights, notes and confirmed additions use the existing export model. The checklist is vertically aligned and the Download action sits beside Back and Close. The approved protection and formatting notices remain.
- Shared `pdf-v456.js` runs entirely locally, without remote services or additional libraries. Standard Western text is selectable; other glyphs use a browser-rendered fallback and may not be searchable or copyable. Visual exports are raster images. Generated files reconstruct content rather than preserving complex original layout. Annotated notes are inline rather than in a side column. Large documents, unusual scripts and actual browser save settings require acceptance testing.
- No library schema change, no migration, no changes to storage/recovery or Writer's Desk editing. Retain v4.5.5 and back up before upgrading. Multi-window v4.7 and tentative glass UI v4.8 remain separate.

**QA:** 331 completed passing checks (65 Node, 27 focused PDF/UI, 5 focused map PDF, 43 manuscript, 37 refinements, 33 workflow, 46 timeline, 21 profile, 26 tree, 28 recovery). A separate 43-check broad map suite was interrupted by environment timeout after 39 passing checks; not included in 331. No live Edge, physical USB, full library restore, standalone or maximum-capacity acceptance claimed. PDF files were parsed using PyMuPDF; representative renders inspected. The older printable HTML assertions were updated to verify actual PDFs; version-only assertions updated for this release.

## v4.5.5 — Manuscript Workflow Refinements (QA candidate)

**December 13, 2026 | Base: complete v4.5.4 release.** Chief QA requested workflow and safety refinements only. No glass UI or multi-window development. The standard Reader remains the default.

- **Writing Desk:** Clear All and Undo remain adjacent but are placed at the far right of the existing toolbar (wrapping as necessary on narrower screens). Copy All, Save, Add to Manuscript, Focus mode and draft exports are unchanged.
- **Custom insertion:** Choose a custom location and continue. The desk attempts a verified save before opening the existing Reader with a movable, collapsible floating panel. Navigate chapters or search original text; choose an Insert here control before a readable original paragraph, or insert at the end. Optional preview is non-persistent. Confirm saves and verifies the addition; Confirm and Cancel return to the originating workspace, restoring the desk draft, selection and scroll where possible. Failed writes retain the proposed addition and permit retry/recovery. Pending writes must be resolved before cancellation or another manuscript change. No separate browser window or multi-window coordination.
- **Protection wording:** New writing is added only to the Character Bookshelf copy; the uploaded source remains unchanged and separately downloadable. Extended export displays the approved note: “Added text may not match your original manuscript's formatting. Review your exported document before submission or publication, as some adjustments may be necessary.” The additional existing export explanation clarifies that reconstructed Word/HTML/TXT exports do not preserve the complete original layout, tables or images.
- **Reader controls:** Edit and Remove on placed additions, including those saved in v4.5.4. Edit opens a movable, expandable editor for the added section only, with word count, save and cancel. Removal requires confirmation. One persistent addition Undo copy restores the last edited/moved/removed section and its placement; a later edit/removal may replace that copy. Manage additions remains available for unplaced text and moving. Neither original bytes nor desk text is changed. The optional added-writing label can be hidden while controls remain available.
- **Character mentions:** Index original text and placed additions in display order, using existing whole-word name/alias matching. Counts and jump-to-match update on addition edits/removals/restores. Original paragraph identifiers remain independent of this index; existing notes and highlights still attach to source paragraphs only. Unplaced additions are not counted until placement review; native PDF text is not indexed.
- **Download Manuscript:** One menu in Reader with Original Manuscript (exact imported bytes), Extended Manuscript (includes placed additions), annotated PDF/source notes report, Custom Export (Word, TXT or printable HTML with options), and Added writing only (TXT). Existing annotated PDF print workflow still reports original source notes only; use combined Custom Export with notes and printable HTML for added text. The Desk's independent draft exports remain where they are; its recovery download is retained. No in-place modification or professional typesetting. Combined export blocks unplaced additions rather than omitting them silently.
- **Data safety:** Existing version-1 sidecar supports an optional `additionUndo` object containing the previous addition and index. No automatic migration or original manuscript edits. Existing 16 MiB sidecar and 2,000-record limits still apply. The same verified save/conflict/recovery pipeline is used. Confirmed attempted changes are recoverable; unconfirmed floating-editor text is not committed to the manuscript or guaranteed by RAM recovery. Keep the tab open; finish or cancel before switching libraries. Imported references remain excluded from emergency RAM recovery. Back up before upgrade; rollback to older code is not certified to preserve new Undo history.
- **Deployment:** GitHub Update Only requires the complete v4.5.4 deployment; preserve paths, never delete existing files or upload writer data, and hard-refresh after GitHub Pages deploys. Full ZIP retained for archives. No live deployment or physical USB tests performed. Multi-window remains planned for v4.7, glass UI for possible v4.8.

**QA:** 342/342 checks passed in completed suites (65 Node, 33 new, 37 prior refinements, 43 prior manuscript, 46 timeline, 21 profile, 26 tree, 43 maps, 28 recovery). The initial maps command timed out after 29 checks; the isolated rerun completed all 43. Isolated Chromium and simulated storage; physical USB/live deployment and full acceptance still outstanding. See QA_REPORT for scope.

## v4.5.4 — Manuscript Workspace Refinements (QA candidate)

**December 13, 2026 | Base: complete v4.5.3 release.** Chief QA requested Copy All, Add to Manuscript, Clear All and Undo. Existing Writing Desk layout, default read-only reader and other workspaces remain intact.

- **Copy All:** copies the complete current plain-text draft, including unsaved text, whitespace and line breaks, without changing selection or writing to disk. Uses the browser Clipboard API; if permission fails, export TXT or copy manually.
- **Clear All / Undo:** adjacent controls. Confirm before clearing. Clear and Undo perform verified saves of the draft and one persistent undo copy in `writing-desk.json`. Undo can swap restored text with newly typed text after confirmation. A second Clear explicitly asks before replacing the previous undo copy. No automatic multi-level history; save/export important writing independently. If a save fails, keep the tab open and use recovery; the attempted draft and undo text remain available.
- **Add to Manuscript:** available for readable DOCX/TXT imports. Choose end of manuscript, end of a chapter (including an added chapter), new chapter at the end, or before a paragraph (select it in Reader or specify its number; preview confirms the location). A separate editable copy is stored as an addition in `manuscript-markings.json`. The desk is not cleared and imported source bytes are never changed. Duplicate additions at the same location require confirmation. Edit or move an added passage, or remove it with confirmation, in Manage manuscript additions. Added writing is displayed in Reader with optional labels; chapter counts include placed additions. Added text is not yet searchable by the original mention/annotation tools. Existing chapter marks and highlights still operate on imported paragraphs.
- **Export:** the marked/combined DOCX, TXT and printable HTML export includes placed additions by default. Uncheck Writing Desk additions to omit them. Download original returns unchanged imported bytes. Existing source-notes PDF report does not include additions. New Word exports reconstruct readable text and do not preserve every source formatting element. PDF imports do not support precise insertions. No imported manuscript is required to use Copy All, Clear All or Undo.
- **Revision review:** additions are tied to the original source checksum and paragraph location. If the imported source changes, all additions are preserved but require explicit placement review; combined export is blocked rather than silently dropping or misplacing them. Download added writing (TXT) is available separately even if the original reference is absent. Existing chapter/highlight relocation rules are unchanged. Move controls operate at paragraph boundaries, not arbitrary character offsets. Moving a new chapter without its heading requires confirmation.
- **Data safety:** new optional `undoText` and `additions` fields extend the existing version-1 workspace files; no automatic migration. Same-tab verified saving, baseline conflict detection, pending recovery and writer ZIP use the existing paths. Limits remain 2,000,000 UTF-16 units per text and 16 MiB per sidecar; up to 2,000 addition records. Clear/Undo reject oversized combined records before modifying the editor. Imported manuscript bytes are excluded from RAM recovery, so recovering additions does not restore the imported reference. No cross-window concurrency guarantee. Older releases are not certified to edit these records; keep a pre-update library backup for rollback.

**QA:** 309/309 checks passed in the completed runs (65 Node, 37 new refinements, 43 previous manuscript, 46 timeline, 21 profile, 26 tree, 43 maps, 28 recovery). Browser harnesses use disposable simulated storage, and the new clipboard check uses a test clipboard stub. A parallel World Maps run was interrupted at 32 passing checks; the isolated rerun completed 43/43. Physical USB, live Edge clipboard permissions, real Microsoft Word, large libraries, full restore, real mobile and native executable acceptance remain outstanding.

**Deployment:** Full release for archive/rollback. GitHub Update Only requires the complete v4.5.3 deployment; upload all extracted contents, preserve paths, do not delete existing files, and hard-refresh after deployment. Back up the actual library before upgrading. The Manuscript expansion is still subject to Chief QA acceptance. Multi-Window remains a separate future update; glass UI remains tentative.

## v4.5.3 — Manuscript Workspace Expansion (QA candidate)

**December 13, 2026 | Base: v4.5.2 Timeline Workspace Expansion.** The Chief QA approved the Timeline in ordinary use and removed the separate Character Creator expansion from the roadmap. This release changes only the Manuscript workstation plus the small shared lifecycle/recovery hooks needed to safeguard original writing. The existing reader remains the default, and the new Writing Desk is optional.

- **Writing Desk:** open from the Manuscript workspace even without an imported reference. One separate plain-text draft per novel, with word count, in-app focus mode, explicit Save draft/Ctrl+S, TXT and genuine Word exports. Navigation attempts a verified save and blocks departure if it fails. This is not an autosaving rich-text or multiple-draft editor. Save regularly; closing or crashing the browser can lose text only in memory. Draft text is limited to 2,000,000 UTF-16 code units and the workspace JSON files to 16 MiB each. No text generation or cloud upload.
- **Chapter Manager:** click a paragraph in the reader and use + Chapter; enter a title or leave blank for automatic numbering. Recognized existing headings stay in the Contents list. Added markers appear before the selected paragraph and include word counts in the Contents list. Rename, move to a selected paragraph, jump or remove a marker without deleting the manuscript. Chapter counts exclude recognized headings and use whitespace-delimited words.
- **Highlighter:** select text within one paragraph (up to a 100,000-character source paragraph), choose yellow, green, blue, pink or purple, and save. Optional notes, edit colors, remove, jump and filter highlights by color in the manager. Highlights are separate from character mentions and passage notes. Visible highlighting uses Chromium's CSS Custom Highlight API. The manager is capped at 2,000 markings. Native PDF remains read-only with page notes and the existing notes report; precise chapter markers and highlights require DOCX/TXT.
- **Revision preservation:** markers retain source SHA-256, paragraph text, neighboring context and precise offsets. For a new source checksum, only a unique exact paragraph with matching adjacent context is placed automatically; ambiguous or changed passages stay in Needs review and may be explicitly reattached. Removing or replacing a reference does not delete markings or the desk draft. No original manuscript bytes are modified by markup or export.
- **Export marked copy:** select Word (DOCX), TXT, or downloadable printable HTML (open it then Print / Save as PDF). Include added chapter headings, optional page breaks for Word/print, highlights and notes on included content. Unplaced included markings are listed separately, not guessed. TXT uses visible bracketed highlight labels; Word uses run shading and Heading 1 style. Exports reconstruct readable text, not original Word formatting, tables, images, layout, or native Word comments. Original recognized headings remain part of the source text. The older margin-note printable export remains available and unchanged; choose the new marked export to include new markers/highlights. No table of contents export in this candidate.
- **Data and safety:** `writing-desk.json` and `manuscript-markings.json`, both independent version-1 records inside the novel folder. No schema migration; existing files are not rewritten on open. New saves use existing verified putJSON/writeHandle plus a sidecar baseline comparison and same-tab write lock. Dirty text and failed marking writes are included in emergency recovery even if the file handle cannot be acquired. Normal writer ZIP includes the sidecars. Imported reference bytes and map source images remain excluded from volatile recovery. Pending changes remain in memory on a failed write; a failed first creation may leave an empty file and require recovery to a different folder rather than an unsafe overwrite. Multi-window locking and atomic external editing are not implemented; do not edit the same library in multiple tabs. No changes to recovery copy speed/verification. No bulk migration or changes to Character Creator, Timeline or maps functionality.
- **Deployment:** full ZIP for archival and rollback; GitHub Update Only ZIP assumes the complete v4.5.2 release, preserves relative paths and leaves all other files in place. Back up library data independently; test disposable data before using real writing. A rollback to v4.5.2 will not expose the new sidecars; keep v4.5.3 and separate backups of new writing. Older versions are not certified for writing to a library that contains new data.

**QA:** 272/272 checks passed (65 Node, 43 manuscript, 46 timeline, 21 profile, 26 tree, 43 maps, 28 recovery). Isolated Chromium with simulated handles; focused test uses test-only SHA-256 bridge because sandbox blocks normal browser navigation. See QA_REPORT.md/PDF for remaining acceptance.

**Roadmap (current):** v4.5.3 Manuscript Workspace Expansion; v4.7 dedicated Multi-Window Workspace (including Character Tree New Character pop-out, separate save/synchronization QA), version may be reconsidered by Chief QA. Tentative glass UI visual overhaul after multi-window; no styling overhaul in this release. Character Creator expansion off the docket unless a need is identified. Recovery speed optimization remains shelved.

## v4.5.2 — Timeline Workspace Expansion (QA candidate)

**December 10, 2026 | Base: v4.5.1 Emergency Recovery Hotfix.** Build from the complete user-uploaded v4.5.1 package. Keep Standard as the default when opening the dedicated Timeline workspace. Graph and Hourly are optional navigation choices; no Character Creator layout or controls have changed.

- **Graph:** chronological positioning on a year axis or sequential/even event spacing. Dates with a matching explicit calendar year refine positions within the year. Unknown-year events stay in a separate section and are never assigned a guessed date. Select a plotted event to edit the single original event. Existing character filter applies. Scroll or drag blank space to pan; zoom 50–300%, reset, expanded in-app Full screen, Escape exits. Export a standalone SVG of the currently filtered graph, including its unplaced events.
- **Hourly:** a shared timeline is always shown first. Select a calendar date or numbered Story Day, navigate previous/next day or jump to a day containing events, and display a full 00:00–24:00 grid with 15-minute, 30-minute, one-hour or two-hour intervals. Overlapping events use separate columns in the shared track. Optional character timelines are collapsed by default; expand and select one or more characters to show their individual tracks alongside the shared one. Collapse to hide the extra tracks. This never duplicates event records. Standard remains the default even if the user last visited Hourly.
- **Precision:** within the dedicated Timeline event editor, expand Optional day, time & color. Select a calendar date, numbered story day or no exact day. Start and end times are optional. A point event has no inferred duration (a minimum-height card is used for readability). A duration may cross midnight when explicitly marked Ends next day; it must be shorter than 24 hours. Date-only and unscheduled events remain available via the Unscheduled events list, not assigned to an invented time. Calendar dates use Gregorian dates (years 0001–9999); numbered story days (1–999999) support other calendars. Day-type and freeform date text remain separate; no automatic conversion. A calendar date supplies a blank Year field and must match a supplied Year. Existing freeform Date or relative time, notes, manual order and character links are retained. Color is optional. SVG export includes the selected day, visible tracks and unscheduled appendix. Full-screen is an expanded in-app workspace, not a separate window.
- **Data:** one `timeline.json` per novel, existing type and version 1 retained. Optional event-level `timing` object (`dayType`, `date`, `storyDay`, `start`, `end`, `nextDay`, `color`) is written only when precision/color is deliberately supplied, or edited for an event that already has metadata. Loading and switching views do not write files. Preserve event-level unknown fields when loading/editing; ordinary writes continue through verified `putJSON`/`writeHandle`. A same-tab timeline write guard and stale Undo check protect against overlapping saves and stale in-memory timeline actions. Character Creator structured timeline still uses the existing interface; hidden precision inputs are disabled there, and existing timing metadata survives an edit. Legacy year/order sorting, manual reordering and deletion are retained. No bulk migration and no change to the v4.5.1 emergency recovery copy routine or capacity limits. No independent windows or cross-window editing.
- **Rollback warning:** v4.5.1 and earlier timeline readers rebuild event records without the additive `timing` field and may discard it on subsequent writes. Keep a pre-update backup and v4.5.1 package. Do not edit a v4.5.2 library with an older build if you need to retain timing data. Older versions are not a safe write-compatible rollback for newly timed events; use the separate pre-update library copy or retain the v4.5.2 data separately.
- **QA:** 65/65 Node regression checks, 46/46 focused Timeline Chromium checks, 21/21 profile, 26/26 tree, 43/43 maps and 28/28 recovery checks (229 total). Isolated browser harnesses with simulated file handles and synthetic records; legacy suites passed before the final timeline-only styling/quick-list adjustments. Focused suite and Node rerun after final changes. The sandbox blocked browser URL navigation, so no live deployment test is claimed. Actual Edge/USB, real mobile, full backup/restore round trip, 400 MB recovery, multi-window and standalone executable remain unverified. A failed write with a resolved file handle was tested; failure before handle lookup, external conflict during timeline editing and a real disconnected drive are not certified. Keep a healthy backup, test on a disposable library, then inspect the new views on the actual deployed site.

**Roadmap:** v4.5.3 Character Creator Expansion (separate); v4.6 Manuscript Workspace Expansion (Writing Desk, Chapter Manager, chapter counts, highlighter, annotated export); v4.7 Multi-Window Workspace (independent windows, Character Tree New Character pop-out, cross-window synchronization/save integrity/recovery). Recovery performance optimization remains shelved. No other workstation expansions in this release.

## v4.5.1 — Emergency Recovery Hotfix (QA candidate)

**Base:** v4.5. No schema change. Reported by Chief QA on two Windows computers: Edge rejects the Documents folder during emergency recovery. Chromium directory-picker protection cannot be bypassed by the web application.

- Direct, uncompressed folder recovery is the primary workflow. Select an existing `Character Bookshelf Back-up` folder on a working drive or create it once in the picker; the interface provides the exact name and a Copy button. Browser clipboard refusal selects the text instead.
- Every recovery creates a new dated child folder with a random uniqueness suffix. Existing recoveries are not modified or automatically deleted. A known original library or its descendants cannot be selected as the destination. Choose a different physical drive; the web app cannot reliably identify physical volumes or prove ancestry if the original handle is inaccessible.
- Cancelled or refused selections display plain-language guidance and preserve the available RAM snapshot. The browser may not distinguish cancellation from protection-related refusal. The app cannot create a folder inside Documents without permission from the browser.
- Writes to the new folder are independent of original-storage save tracking. Each file is read back and compared byte for byte; the manifest is written last. An unfinished attempt remains separate and cannot be opened using Continue working. A fresh attempt uses a new folder.
- Continue working rechecks available recovery bytes and the manifest before reconnecting, then restores the selected writer and, where supported, novel/profile/tree/timeline/manuscript view. The verified snapshot seeds RAM for the new library instead of discarding its bytes during the switch. Partial recovery is clearly labeled; no claim of complete original-library restoration is made.
- Try original location again invokes existing conflict-aware Refresh View. Other recovery options provides an uncompressed ZIP download and a report. A ZIP is a last resort, must be extracted before opening, and downloading is not proof of a successful disk save. Direct folder recovery requires no ZIP or extraction.
- Existing snapshot budget (384 MiB / 402.65 MB, 20,000 files) and exclusions remain: imported manuscript copies and map source images are not captured; partial recovery may only contain the current writer and other files may be missing. Keep the tab open, maintain independent normal backups, and use originals to re-link excluded references.

**QA:** 65/65 Node regression tests; 28/28 focused recovery Chromium checks; 21 profile, 26 tree, and 43 map Chromium checks passed in this hotfix work. Simulated file handles and synthetic sample data only. Physical USB/Windows Edge picker, clipboard success, full-capacity recovery, actual browser/drive crash, real mobile, full backup/restore, live deployment and offline executable acceptance remain unverified. Retain v4.5 and a separate real backup before testing.

**Roadmap:** v4.5.x profile refinements remain open; v4.6 Manuscript Workspace Expansion (Writing Desk, chapter markers/management, highlighter, annotated export under discussion); v4.7 dedicated Multi-Window Workspace including Character Tree New Character pop-out and separate save/synchronization QA. No implementation of these deferred features in this hotfix.

## v4.5 — Character Profile Expansion (QA candidate)

- Add optional **Year born** and **Year died** to Basic Information for both existing and new profiles, directly below Full name and Age / ages. The fields are text, supporting approximate dates, BCE and fictional calendars. Blank means not specified; no inferred living status, age-at-death calculation, date validation or timeline events. Existing Age / Ages, development prompts, notes and relationships remain independent.
- Character Tree displays the supplied lifespan in place of the Open profile caption (the name remains the profile button). A single supplied year reads Born or Died; neither supplied leaves the original caption. Long captions are shortened visually, with full text in the on-screen tooltip and full profile exports. Tree export includes lifespan when provided. Groups, workspace, positions and relationship routing are unchanged.
- Search labels, reviewed JSON import fields, revision comparison and PDF/DOCX profile export field models include the two new properties (`basic.yearBorn`, `basic.yearDied`). Generic disk serialization, series copy and backup mechanisms remain unchanged. No schema bump or bulk migration. Legacy profiles are unchanged on open; only edits write fields.
- Multi-window functionality remains a separate future release, as do additional profile improvements, terrain refinement and permanent branding.

- 65/65 Node regression checks; 21/21 focused profile, 26/26 existing tree and 43/43 existing map Chromium harness checks. Real-device acceptance pending. Retain v4.4.


## v4.4 — Character Tree Expansion (QA candidate)

- Shared parent drop targets, explicit family branches, collision-aware routing and labels. Collapsible named/color-coded groups, pan/zoom, fit, full-screen workspace, finder and minimap. Optional group metadata; original links intact.
- Map point-draft Undo/Redo, local star favicon. No new map schema or terrain changes.
- 65/65 Node checks; 26/26 tree and 43/43 map isolated Chromium checks. Real-device acceptance pending. Retain v4.3.2 and a separate pre-update library backup.

## v4.3.2 — Shape Drag Placement Hotfix (QA candidate)

- Click-and-drag placement with live preview and dimensions for geometric shapes, generated landmasses/islands and building templates.
- Single-click preset placement remains; Shift constrains equal dimensions, Escape cancels, and Repeat placement retains the last dimensions.
- No schema or geography-generator change; v4.3.1 remains the rollback baseline.
- 54/54 Node checks and 37/37 isolated Chromium checks passed (24 existing plus 13 focused checks); real-device acceptance pending.

## v4.3.1 — Natural Geography & Placement Update (QA candidate)

- Replaced the radial irregular outline generator with locally computed elevation contours, uneven headlands, bays, variable coastline detail and unequal island clusters. No external assets or AI service.
- New Map tools return to pan after each successful object placement; optional Repeat placement is unchecked by default and resets on exit. Measurement remains available while measuring.
- Existing saved outlines remain unchanged. No additional schema migration. Existing town templates and road behavior retained apart from placement.
- 54/54 Node checks and 24/24 isolated Chromium harness checks passed; 120 single outlines and 12 clusters reviewed. Real-device acceptance remains pending.

## v4.3 — World Maps Expansion (QA candidate)

- Offline-capable procedural landmass and island geometry, varied shapes with preview/roughness/count controls, and geometric placement inside the editor.
- Custom point-to-point and freehand closed boundaries for land, water and buildings; optional smoothing and draggable boundary points.
- Editable road routes, six transportation styles, visual intersections, optional endpoint snapping and lane markings.
- 24 top-down architectural/infrastructure templates, independent width/height, editable names/notes/colors, contextual editing and layer ordering.
- Map scale calibration and temporary route measurement; all map creation logic is bundled locally.
- Existing map schema 1 and index remain readable; expanded maps use schema 2 and older releases refuse them. No automatic data migration.
- 51/51 Node tests and 17/17 in-memory Chromium harness checks passed, including a render-only 1,080-object fixture; physical device/live deployment acceptance remains outstanding.

## v4.2.8 — Map Import Cancel Hotfix (QA candidate)

- Cancel in Import Saved Map closes the dialog without validating hidden required fields.
- No changes to map copying, source files, storage, other dialogs, or mobile UI.

## v4.2.7 — Import Saved Editable Maps Hotfix (QA candidate)
- Adds an explicit **Map files → Import Saved Map** workflow to bring editable maps from a different writer/library folder into the active writer's selected novel or series.
- Accepts a source folder containing `world-maps/maps/` plus its image directory, or one map JSON file. Image-backed folder imports copy images only after SHA-256 source fingerprint validation; JSON-only imports remain Unlinked until re-linked.
- Always generates independent map/annotation IDs, previews source/destination, refuses ID overwrite, preserves original source files and never merges/synchronizes existing maps.
- Failed writes leave the map index unchanged and attempt safe cleanup of unregistered staged files; recovery/backup formats unchanged.
- 35/35 Node regression tests and simulated Chromium browser workflows passed; not yet validated on physical USB or live GitHub Pages.

## v4.2.6 — Writer Folder Discovery Hotfix (QA candidate)
- Detects unregistered writer folders copied directly into the active library by validating legacy book/series metadata.
- Writer selection gains a Scan button, external folder picker, Chromium folder drop area, and reviewed registration preview.
- In-place registration updates only the library manifest. External folder import copies to a new directory with per-file verification; existing writer data is not overwritten or merged.
- Refuses duplicate writer names/IDs, checks the manifest for external changes, and avoids accidental collisions with folders that exist on disk but are not registered.
- 30/30 Node tests and Chromium simulated-folder import scenarios, including actual Claire 30-book/312-file data, passed. No real USB/OS folder-drop/live deployment testing yet.


## v4.2.5 — Classic Cover Titles & Compact Labels (QA candidate)
- Restored on-cover titles for generated book covers in standard and compact layouts.
- Supplementary readable title boxes appear **only** when adaptive cover width is under 150px; standard covers have no separate box.
- Uploaded cover artwork stays unmodified; the existing full-title hover/focus/long-press preview remains for every book.
- Spine View continues using vertical, live text, including books with uploaded artwork. Book deletion and series badges stay on the cover rather than the compact label.
- No map-code, storage, recovery, writer/novel JSON schema, series behavior or imported manuscript changes.
- 25/25 Node tests and 5 focused Chromium bookshelf cases passed; real-device/live-site acceptance remains outstanding.


## v4.2.4 — Bookshelf Readability & Contextual Stamp Controls (QA candidate)
- Cover view gains consistent-height readable title ribbons above cover art. Titles truncate after two lines without changing the original cover file; complete title tooltip on hover, keyboard focus or touch long-press.
- Spine view always uses vertically typeset live text even for books with uploaded cover art. Book-cover content is preserved in the underlying DOM for mode switching and only shown in Cover View.
- Slightly less aggressive cover density protects legibility while preserving adaptive sizing, user-selected spine mode, and existing series grouping behavior.
- World Maps shows a compact resize/rotate popover only for a selected stamp; the overlay is absolutely positioned relative to the map workspace to avoid changing canvas dimensions or camera view. It hides on deselection or non-stamp selection.
- `bookshelf-v424.css` isolates the bookshelf presentation change. No local-library schema or map JSON change, migration, deletion, or automatic sync.
- 23/23 Node tests, browser rendering at 1366px (6 & 30 books) and 740px (30 books), and synthetic map-edit workflow passed. Live USB, GitHub Pages, Android, print/export and comprehensive backup/recovery still require actual hardware QA.

## v4.2.3 — Map Interaction & Adaptive Bookshelf (previous release)
- Default drag-to-pan navigation, double-click selection and saved text editing, Ctrl+C/V/D on annotations, fixed-center reciprocal resizing and permanently visible Fit to Screen.
- Adaptive bookshelf density and per-writer opt-in Spine View; recovery badge units converted to decimal MB for clarity.
- Previous candidate retained independently for rollback.

## v4.2.2 — World Maps Startup Hotfix (QA candidate)
- Fixed a missing closing parenthesis in `world-maps.js` pencil drawing logic; v4.2.1's entire map module failed to parse and therefore never connected to the writer's existing map files.
- Added a visible startup/connection failure state and removed the inappropriate standalone-folder prompt from failed embedded sessions.
- Improved exclusive menu handling, cache-busting, updated docs and realistic ES-module syntax testing.
- No schema migration and no deletion or replacement of map data; compatibility with v4.2.0/v4.2.1 map JSON retained.
- Browser smoke verified using disposable simulated storage; real GitHub/USB/device acceptance still required.

## v4.2.1 — World Maps full-page workspace, interaction repairs and hybrid stamps (candidate)

- Replaced the World Maps modal with a full-viewport in-app page while retaining the same writer folder bridge and independent map schema.
- Reorganized editor chrome: compact tools, contextual stamp chooser, collapsible map list, Views menu for Fit/zoom/editor grid, Back navigation.
- Fixed initial Fit using the visible stage container rather than the hidden SVG (preventing a zero-size viewBox).
- Reworked pointer gesture handling: move only the active object's SVG attributes during dragging; update the viewport directly when panning; preserve pointer capture without replacing the whole SVG tree mid-gesture.
- Eraser now removes the clicked annotation at pointer-down, with a small hit tolerance for thin pencil strokes; stamps include transparent selection hit regions that are removed from exports.
- Pencil uses a distinct pencil cursor; grabbing cursor appears only during Pan dragging.
- Stamps use restrained monochrome hybrid-cartography linework and retain one-object cluster storage.
- Editor grid never renders into any export format (PNG, SVG, Print/Save as PDF); it is visible only in the editor.
- Characters page nav/action buttons are smaller with single-line labels and better novel-title flex sizing.
- Maintains additive `world-maps/` storage, verified-save and image-excluded RAM recovery architecture; **no schema migration**.
- Confirmed 9/9 pure map-data Node tests; full browser pointer tests were blocked by Chromium environment URL policy and remain for real-device QA. No deployment performed.

## v4.2.0 — World Maps (Release B)
- Adds novel and series World Maps launchers, locally stored maps/overlays and limited recovery/backup integration.
- Blank canvas, optional grid and shapes; imported licensed image and independent annotations.
- Text, pencil, stamps/clusters, object editing, undo/redo.
- Independent series/novel copies; combined versions with all/select, preview, duplicate protection and revision.
- PNG/SVG/Print-to-PDF; Unlinked source re-link or blank/reset choices.

## v4.1.4 — Interface Refinement (Release A)
- Slim header; redundant top Storage Status hidden, footer status retained.
- Import Character upload/drop popover; reviewed imports preserved.

## Previous releases (retained source)

# Release History

## v4.1.3 — Dedicated Mobile Update

- Mobile-only compact action menu; save and recovery status remain visible.
- Fixed cramped book/novel headings and inconsistent action layouts on narrow screens.
- Tightened vertical gap above book covers; horizontally scrollable recent characters and shelf rows on phones.
- Touch-friendly navigation on character, tree, series, timeline, manuscript, notes, and character gallery views.
- Fix for 768px novel heading overflow; desktop reference at 1024px and 1366px pixel-identical in sampled regions.
- Tutorial expanded with mobile instructions and actual test-build screenshots.
- **No storage or file-schema changes.** Dedicated release for easy code-only rollback to v4.1.2.

---

# Character Bookshelf — Release History

## v4.1.2 — Character Development & Manuscript Notes

- General Lie/Truth/Want/Need prompts for newly created profiles; older profiles retain historical questions, with a freeform arc type for all.
- Drag-and-drop imports for manuscripts and character JSON, retaining existing confirmations and duplicate reviews.
- Current RAM recovery size in the save-status toolbar.
- Passage and chapter/page manuscript notes stored separately, conservative reattachment after revisions, and TXT/DOCX printable margin-note export (PDF imports have notes-only export limitation).
- Novel-wide notes, searchable across the writer library, and optional character tags with gallery filters.
- Inline book-title editing and desktop action-button alignment polish.
- Illustrated tutorial updated for this release; mobile redesign remains separate.


## v4.1.1 — Unified Bookshelf Series Links

- Removed dedicated bookshelf rows and headings for series.
- Linked books now remain among standalone novels on the ordinary bookshelf, grouped beside each other in series order.
- A subtle clickable ◇ series label on each linked cover opens its specific Series page.
- Updated the tutorial and actual bookshelf screenshot for the unified layout.

## v4.1 — Linked Novel Series, Manuscript Navigation & Reliability

- Link novels within a named series, display them together on the bookshelf, and reorder them without moving the original folders.
- Series page that merges per-book structured timeline events chronologically, with an explicit source-book label and a separate undated/relative-events section.
- Copy characters and portraits between linked books as independent profiles. Relationships are deferred until both copied endpoints are available, then remapped to the destination IDs. Intentionally removed links remain removed.
- TXT/DOCX manuscript character sidebar, confirmed aliases/nicknames, whole-word mention counts, chapter context, jump-to-occurrence highlights, and next/previous controls. The native PDF reader does not support precise mention indexing in this version.
- Exclude imported manuscript reference bytes from volatile RAM recovery, prioritize essential JSON, and retain imported manuscripts inside regular writer ZIP backups.
- Temporary writer-wide search index with save invalidation and staleness refresh.
- Illustrated, optional tutorial with nine navigable topics, real v4.1 screenshots, pop-out window and a permanent footer Tutorial link.
- Preserve the v4.0.2 fixed navigation and relationship colors, and existing USB library/character file formats.



This is an archival summary of the release notes built into Character Bookshelf v4.0. Entries are based on the retained development releases, not the unfinished OneDrive-era prototype. Precise historical release dates are omitted where unverified.

## v4.0.1 — Pinned Navigation Hotfix

- Fixed top toolbar positioning during page scrolling at desktop and mobile widths
- Reserved space automatically for the toolbar to avoid covering content
- Refreshed asset URLs to avoid stale stylesheet and script caches

## v4.0 — Visual & Manuscript Reading

- Sticky navigation and clearer active-page indicators
- Subtle, distinct relationship colors and a collapsible legend
- Read-only DOCX, PDF and TXT reader with novel and bookshelf entry points
- Version footer with complete release history
- Responsive navigation and layout refinements

## v3.9 — Storage Reliability & Recovery

- Writer deletion safeguards and simplified writer creation
- Verified writes and file conflict detection
- RAM snapshots, recovery to another folder, and recovery reports
- Storage status and backup reminders

## v3.8 — Character History & Library Tools

- Created/updated dates and sorting
- Whole-word writer-wide search with highlighted destinations
- Compare revisions and export or restore writer backups
- Recently worked on and clickable Bookshelf logo

## v3.7 — Character Import Review

- Compare proposed updates next to editable existing profiles
- Review imported new characters before saving
- Duplicate detection and safe cancellations

## v3.6 — Timeline & Library Enhancements

- Novel and character-linked timeline events
- Writer-wide library search and uploaded book covers
- Character revision history and relationship tree PNG/PDF export

## v3.5 — Refresh & Navigation

- In-app Refresh View
- Per-page Undo and preserved navigation after browser reload

## v3.4 — Relationship Tree Improvements

- Clearer tree connections and extended relationship types
- Multiple target connections and drag-to-link
- One-step Undo

## v3.3 — Character Tree

- Editable relationship map with automatic layout
- Persistent character card positions and relationship types

## v3.2 — Deletion Safeguards

- Delete characters and novels with confirmation warnings

## v3.1 — Character Bookshelf Naming

- Application renamed Character Bookshelf
- New Character Bookshelf folder name; compatibility with existing Character Archive folders

## v3.0 — USB Bookshelf & Exports

- Refined USB library folder organization
- PDF and DOCX character and whole-novel exports

## v2.0 — Writer Bookshelves

- Writer-specific bookshelves
- All Characters galleries and improved navigation

## v1.0 — Original USB Release

- First functional USB-based character library, writer profiles, autosave, portraits, and individual JSON character files
- Initial cloud storage integration proved unsuccessful, prompting a transition to USB-based local storage.


