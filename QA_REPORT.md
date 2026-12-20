# Character Bookshelf v4.7.1 - Design and Binder Refinement

December 20, 2026 • Base: complete v4.7 • QA candidate; not deployed.

## Automated and generated-file validation
- 187 tests passed: 174 inherited and 13 new. Zero failures or skips.
- New checks cover camera geometry, negative coordinates, collapsed groups, manual camera control, binding margin geometry, Letter and A4, real index pagination, individual character starts, multi-page contents, long words, optional artwork bounds, genuine PDF and Word formats, field markup and private draft exclusion.
- Synthetic 18-page PDF produced by the actual export engine; six table-of-contents references match real page text, every printed page number and mirrored 1.25-inch binding margin checked, first four pages rendered and visually inspected.
- DOCX archive/XML checked and opened and rendered in LibreOffice (17 pages); six page references independently resolved to correct targets. Page numbers may differ from the PDF because Word reflows text. Update fields in Word after opening/editing.
- Browser launch attempted; 0 browser checks completed. Chromium executable unavailable. Actual UI appearance, browser-based workflows, native folder handles and physical USB acceptance remain unverified.
- Production JS syntax, unique HTML IDs, local asset paths, ZIP integrity and update overlay checked.

## Acceptance checklist
1. Back up the library separately. Apply the update-only ZIP over v4.7 or use the full release in a clean app directory. Refresh and verify 4.7.1.
2. Toggle light/dark/system and inspect all workspaces; check that the toolbar, More and Settings remain accessible. Verify no book/character distortion.
3. Open a crowded Character Tree at 16:9 and ultrawide. Confirm all visible cards are centered without changing their saved arrangement; test drag, zoom, fit, group collapse, fullscreen and sidebar. Force Standard to check stacked layout.
4. Open a disposable novel with a manuscript; choose Side by side. Review alignment, divider, panels, narrow stacking, focus and Save draft. Confirm Replace manuscript is accessible and imported source remains unchanged.
5. Export a multi-character Binder PDF with Letter/A4, duplex/single-sided, binding margin, dividers, grayscale and optional art. Inspect the contents, character starts, folios and hole-punch clearance at actual size. Confirm opted-out drafts/additions remain absent. Open Word, update page references and inspect.
6. Open Getting Started in both themes. Confirm portable pins/groups and workspace preferences are unchanged when moving the backed-up drive. Verify writer setup save status before ejecting. No simultaneous editing.
