# Character Bookshelf v4.7.6 — QA report

**December 28, 2026 | Base: complete v4.7.5. QA candidate; not deployed.**

- **Delete controls:** Replace proportional pseudo-element strokes with one shared, fixed-size 14 × 14 CSS-pixel SVG icon, centered by an absolutely positioned, auto-margined box inside each existing button. The symmetric paths cross at the center of the viewBox. Covers, spines, and character cards all use the same markup and stroke; current button dimensions, colors, hover behavior, accessible names, confirmation and Undo are preserved. No layout or navigation redesign.
- **Manuscript Find:** The actual PDF-converted Stern Lake DOCX contains U+FB02 (Latin small ligature fl) in the word “flower,” which confirmed the reason v4.7.5 failed. Normalize the seven Latin presentation ligatures U+FB00–U+FB06 in the search comparison and preserve exact original offsets. The paired source/query variants match; a partial match within one visual ligature highlights the entire single glyph rather than duplicating identical ranges. No rewriting of original manuscript, annotations or additions; punctuation, accents, meaningful joiners and PDF viewer Find are unchanged.
- **Scope:** Keep v4.7.5 gallery spacing and card sizes, portable writer storage, schemas, navigation freeze through January 3, 2027, and current Maps workspace. No writer content or manuscript is included in the packages.
- **Verification:** 231/231 Node checks passed (228 prior coverage, including an updated icon test, plus 3 added), root JS/MJS syntax passed; direct comparison against the exact DOCX paragraph reproduces zero matches in v4.7.5 and one correctly mapped match in v4.7.6. Live browser geometry still needs validation: the local Chromium executable is missing and the separate isolated cloud browser preview was blocked. Source-level vector and offset tests are not substitutes for real Edge QC.

## Results

| Check | Result |
|---|---|
| Node tests | 231/231 passed |
| Actual DOCX paragraph comparison | v4.7.5: 0; v4.7.6: 1, exact source span |
| Root JS/MJS syntax | Passed |
| Real-browser visual checks | Blocked; 0 completed |
| Release ZIP integrity and overlay | Verified during packaging against frozen v4.7.5 |

## Install and verify

1. Preserve the complete v4.7.5 application and make a separate writer-library backup.
2. Extract the update-only ZIP into the complete v4.7.5 repository root, preserving paths. Commit/deploy using the usual GitHub workflow, without uploading writer files. Refresh to confirm v4.7.6.
3. At normal zoom and common zoom sizes, check the delete icon in cover, spine (hover), and character cards. All should use one fixed-size X centered inside their existing buttons in dark and light mode. Use a disposable library if testing delete/Undo.
4. In Stern Lake, type the complete phrase “Mom! I found the flower” and verify one match with the original text highlighted. Test the previous/next controls, notes and existing highlights.
5. Roll back to the frozen v4.7.5 files if needed; this update does not migrate or rewrite writer data.
