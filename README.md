# Character Bookshelf v4.5.1 — Emergency Recovery Hotfix

**December 6, 2026 | QA candidate | Base: v4.5.**

## Installation

Back up the writer library (including tree metadata, maps and images), retain the full v4.5 ZIP, and test a disposable library first. Publish every application file, preserving relative paths, over application code, not writer data. Hard-refresh Edge/Chrome and confirm the v4.5.1 footer. Use a compatible served origin; double-clicking index.html is unsupported.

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

## Character Profile Expansion

- Add optional **Year born** and **Year died** to Basic Information for both existing and new profiles, directly below Full name and Age / ages. The fields are text, supporting approximate dates, BCE and fictional calendars. Blank means not specified; no inferred living status, age-at-death calculation, date validation or timeline events. Existing Age / Ages, development prompts, notes and relationships remain independent.
- Character Tree displays the supplied lifespan in place of the Open profile caption (the name remains the profile button). A single supplied year reads Born or Died; neither supplied leaves the original caption. Long captions are shortened visually, with full text in the on-screen tooltip and full profile exports. Tree export includes lifespan when provided. Groups, workspace, positions and relationship routing are unchanged.
- Search labels, reviewed JSON import fields, revision comparison and PDF/DOCX profile export field models include the two new properties (`basic.yearBorn`, `basic.yearDied`). Generic disk serialization, series copy and backup mechanisms remain unchanged. No schema bump or bulk migration. Legacy profiles are unchanged on open; only edits write fields.
- Multi-window functionality remains a separate future release, as do additional profile improvements, terrain refinement and permanent branding.

## Character Tree Expansion

- Existing relationship records remain the source of truth. Drag a child by its handle onto the blue dot between spouses/partners and confirm to create only missing parent links. Existing links and notes remain intact; conflicting relationship types are not silently overwritten. Marriage never automatically implies parentage. Confirmed shared children render on a common branch; single-parent and other relationships remain individual.
- Choose **+ Group**, select at least two characters and supply a custom group name, or leave it blank to suggest the selected spouse pair's names (otherwise a generic name). A surname is not required. Select a color. A character belongs to at most one visual group; nested groups are deferred. Click the group title to collapse or expand; use **Manage groups** to edit or dissolve without deleting profiles. Move a group with its handle. Collapse and group membership are saved in the existing tree metadata. External relationships remain associated with their actual members, and their names appear in collapsed-group labels where space permits. The full Edit connections list remains available.
- Drag blank space to pan. Use +/-, Ctrl+wheel, Fit all, Find character, the minimap, or Full screen. Full screen is an in-app expanded workspace; Escape exits. The canvas grows with positions and supports negative coordinates through an origin offset. Zoom ranges from 8% to 200%. Find expands a collapsed group containing the selected character. Fit all fits the visible layout within the available zoom range. Existing saved positions are retained; Automatic layout remains an explicit action.
- Relationship labels seek unoccupied positions and difficult links attempt alternate routing around cards and previously drawn lines. Label placement may omit a label if no collision-free position is found; the full connection editor remains available. Obstacle-routing search is bounded (250 visible nodes / 750 edges); larger diagrams use simpler paths. No guarantee of zero crossings for every arrangement.
- Tree PNG/PDF exports show every character even when a group is collapsed. Group containers are presentation-only and not included in these exports. Relationship legend remains available. Favicon is the existing four-pointed star in a locally bundled SVG, not a new logo.

## World Maps point-draft Undo

While drawing point-to-point roads, custom boundaries or measurement routes, Undo removes the latest draft point and Redo restores it. A new point clears draft Redo. Undo on an empty draft cannot erase a saved map object; leave the tool to undo completed objects. Escape cancels the draft. Finished geometry still uses the original object-level Undo/Redo history. The v4.3.2 drag placement and v4.3.1 coastline generator are unchanged.

## Shape placement hotfix

- Select a geometric shape, generated landmass/island cluster, or building template. Click once for preset dimensions, or click and drag from one corner to another. The preview and width/height fields update as you draw. Hold Shift for equal dimensions; release to commit one object. Escape cancels without saving; interrupted pointer gestures also discard the preview.
- After release, pan mode resumes unless Repeat placement is checked. Repeat keeps the last dimensions. Very small motions under four screen pixels are treated as clicks; drawn dimensions are rounded to whole map units and bounded by the existing size limits.
- The saved map schema, terrain generator, road rendering, building templates, and original freehand drawing are unchanged.

## Existing tools

- **Terrain:** choose Irregular landmass or Island cluster; adjust roughness, width, height, number of islands and color, inspect the preview, then click or drag to place. Regenerate selects a new preview; after successful placement the next seed is prepared. The new elevation-contour generator creates asymmetrical coastlines and unequal island clusters. Roughness changes local detail. The Map tools strip returns to navigation after each creation unless Repeat placement is checked; leaving the strip resets that checkbox. New maps created with an irregular outline also get randomized geometry. Existing outlines stay unchanged. Oval, rectangle and triangle placement is also available.
- **Custom landmass / water / building:** choose Point-to-point or Freehand. In point mode, click vertices and click Finish (or Enter); for closed boundaries, clicking near the starting point also finishes. Freehand closes and fills on release. Smooth corners is optional. Escape or Cancel / navigate discards the unfinished shape.
- **Road / path / railway:** choose residential, main, highway, dirt/gravel, footpath or rail style. Adjust width, color, lane markings, endpoint snapping and optional smoothing. Draw a two-point straight route, longer point-to-point route or freehand route. Finish commits one independently editable road.
- **Building / infrastructure:** choose from 24 top-down templates (including houses, apartments, school, hospital, church, police, fire station, store, restaurant, office, warehouse, barn, gas station, parking, bridge, park, sports field, water tower, and basic footprint shapes). Set width and height independently and click or drag to place. Custom building uses the shared closed-boundary tool.
- **Edit:** leave Map tools and double-click a visible filled part of an expanded object or the road surface. Use Properties for name, notes, color, dimensions/rotation or road style/width/markings, smoothing and layer order; Edit points exposes draggable control points. Duplicate, Rotate and Remove are available in the contextual strip. The existing Object menu and copy/paste shortcuts still work. Road resize changes stroke width; route changes use Edit points. Names appear on the map; notes are not printed.
- **Set scale:** click two reference points, then enter the known real-world distance and units (meters, feet, kilometers or miles). **Measure distance** accepts two or more points; click Finish to calculate. Scale is stored; measurement overlay is temporary and excluded from exports. Uncalibrated maps report map-coordinate units, not real-world distances. Clear scale is available in the calibration dialog. The scale assumes a flat, uniformly scaled map.


## Compatibility and acceptance

No automatic data migration or new schema version. The two character properties are additive. v4.4 does not display or compare the new fields; preserve a v4.5 library backup before rolling back, and do not assume complete backward compatibility. The tree metadata gains optional `groups` and can save negative positions. Old releases do not understand groups or the expanded coordinate space; use a separate pre-v4.4 library backup with v4.3.2 for rollback. Never replace your only copy of new work. Existing map schema-2 files remain incompatible with v4.2.8 and earlier. Back up first, deploy the whole ZIP, hard-refresh, and confirm the v4.5.1 footer. Real USB, live deployment, integrated host workflows, full writer backup/restore, PDF print, mobile and standalone executable remain unverified. This is the web release, not an offline executable package.

See QA_REPORT.pdf and tests/QA_BROWSER_RESULTS.txt for measured coverage and limitations.
