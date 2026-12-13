# QA report — v4.5.6

## v4.5.6 — Direct PDF Export & Interface Refinements (QA candidate)

**December 13, 2026 | Base: complete v4.5.5 release.** PDF actions now download real `.pdf` files locally, with no print dialog, intermediate HTML or new tab. Existing PDF viewing is unchanged.

- Profile and whole-novel character collection PDF: paginated text and available portraits.
- Character Tree and World Maps: full graphic rendered onto a PDF page. Raster resolution is bounded to browser-safe limits; SVG remains available for scalable map art. Tree PNG and map PNG/SVG remain unchanged.
- Annotated manuscript PDF: original reference text with inline notes at matched passages and an appendix for notes requiring review. Native PDF sources continue to produce a notes-only report, with page references. Original source download remains byte-for-byte unchanged. For added writing, use Custom Export with Writing Desk additions and notes selected.
- Custom / Extended export: genuine PDF option replaces the print-oriented HTML option; Word and TXT remain. Chapter headings, page breaks, highlights, notes and confirmed additions use the existing export model. The checklist is vertically aligned and the Download action sits beside Back and Close. The approved protection and formatting notices remain.
- Shared `pdf-v456.js` runs entirely locally, without remote services or additional libraries. Standard Western text is selectable; other glyphs use a browser-rendered fallback and may not be searchable or copyable. Visual exports are raster images. Generated files reconstruct content rather than preserving complex original layout. Annotated notes are inline rather than in a side column. Large documents, unusual scripts and actual browser save settings require acceptance testing.
- No library schema change, no migration, no changes to storage/recovery or Writer's Desk editing. Retain v4.5.5 and back up before upgrading. Multi-window v4.7 and tentative glass UI v4.8 remain separate.

**QA:** 331 completed passing checks (65 Node, 27 focused PDF/UI, 5 focused map PDF, 43 manuscript, 37 refinements, 33 workflow, 46 timeline, 21 profile, 26 tree, 28 recovery). A separate 43-check broad map suite was interrupted by environment timeout after 39 passing checks; not included in 331. No live Edge, physical USB, full library restore, standalone or maximum-capacity acceptance claimed. PDF files were parsed using PyMuPDF; representative renders inspected. The older printable HTML assertions were updated to verify actual PDFs; version-only assertions updated for this release.


## Test reproduction
Run `node --test tests/*.test.mjs`; browser suites require Python, Playwright, Chromium, and PyMuPDF for PDF validation. See `tests/QA_BROWSER_RESULTS.txt` for current logs. The new focused tests are `tests/browser-v456-pdf.py` and `tests/browser-v456-map-pdf.py`.
