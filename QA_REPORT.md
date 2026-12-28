# Character Bookshelf v4.7.4 — QA Report

December 28, 2026 | Base: v4.7.3 | QA candidate; not deployed

## Results

- 219 Node checks passed; 211 inherited and 8 new. Zero failures.
- All production root JavaScript and module files passed Node syntax checks.
- Browser acceptance attempted: design and storage suites could not launch because the Chromium executable is missing. Zero browser checks completed. No claim of desktop/mobile visual validation or physical-drive testing.
- Previous v4.7.3 release retained; all changes developed in a separate copy. No writer data used, no GitHub deployment performed.

## New functional coverage

- Map labels: text/size/color changed together, one checkpoint, original position and rotation retained, cancel and unchanged submission do not checkpoint; stale-map dialog cannot mutate another map.
- Map owner grouping: different map families within a novel share one heading; scopes remain separate; copy labels retained.
- Novel notes: persisted ordering and optional subject, unsaved sibling draft retained through re-render; simulated external conflict rejected without overwrite.
- Timeline links: same-novel events only, no self-link, verified file write and Undo; deletion removes references and Undo restores them.
- Calendar: distinct choices survive writer setup reload and are preserved by later navigation-preference changes.
- Manuscript Find: literal matching (including brackets), case-insensitive matches across text-node/markup boundaries, match cap; source nodes unchanged.

## Compatibility and scope

Additive optional fields in existing version-1 files: novel notes subject, timeline event linkedEventIds, writer setup per-novel calendar. Older files require no migration. Existing map labels use existing text/color/fontSize fields. No storage limit or global navigation change. v4.7.3 rollback app remains intact, but older code may drop calendar overrides on subsequent writer-setup writes; keep a pre-patch data backup.

SVG/JPEG XL support, zoomed-area extraction, major map editor redesign (tool panels, asset transformations, road curves, wider undo reliability) and mobile performance/design remain out of scope. Native PDF Find is provided by the browser, not the app. Text search displays at most 10,000 matches. On browsers without CSS Highlight support, navigation selects the active matching range rather than painting every match.

## Real-device acceptance required

Use a disposable copy before replacing the production app. See README for exact checklist. Confirm map text controls and saved appearance, notes order and pin/binder subjects, timeline links and filters, calendar portability between two PCs, manuscript search alongside highlights, narrower tree stacking and gallery spacing. Recheck disconnect warning on a safely removable expendable drive. Confirm no toolbar regressions. 
