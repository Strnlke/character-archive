# Character Bookshelf v4.7.2 — QA Report

December 20, 2026 | Base: v4.7.1 | QA candidate; not deployed

## Results

- 196 automated checks passed; 0 failed, 0 skipped. Includes 187 regression checks and 9 new navigation and maps checks.
- v4.7 navigation-v464.js restored byte-for-byte; v4.7.1 toolbar wrapping rules alone removed. Binder, Character Tree, writing workspace, existing map formats and storage logic unchanged.
- New map checks cover local outside pointer and click suppression, parent-to-iframe menu dismissal, menu item choice, direct menu switching, Escape, cancellation, double-click safety, normal editor/keyboard actions and restored breakpoints.
- Browser acceptance attempted, 0 checks completed; Chromium executable unavailable. Tests use synthetic event dispatch and mocked document/bridge. Actual event propagation, touch interactions and visual layout remain live QC.
- Previous Binder PDF/DOCX rendering results remain in tests/QA_BINDER_RESULTS.txt; export code is unchanged. Syntax, HTML resource paths and ZIP overlay checked.

## Quick acceptance

1. Back up writer library; update over v4.7.1, refresh, verify v4.7.2.
2. Compare toolbar in each workspace to the approved v4.7 toolbar, especially wide layouts.
3. Open a disposable map. Choose pencil, erase, stamp or Design. Open View/Object/Maps, click empty canvas or an annotation. The dropdown should close, with no modification. Next click resumes selected tool. Switch menus and use menu items directly. Test Escape, sidebar, and the parent More dropdown.
4. Verify existing pins, writer settings, Character Tree, and approved Binder remain unchanged.

Navigation design freeze: through January 3, 2027, except explicit user requests or necessary narrowly scoped functional fixes.
