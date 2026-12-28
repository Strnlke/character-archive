# Character Bookshelf v4.7.5 — QA report

**December 28, 2026 | Base: complete v4.7.4. QA candidate; not deployed.**

- **Delete controls:** Center the X geometrically in the existing book and character delete buttons, including compact spine view. Retain their click handlers, accessible names, confirmation and undo behavior.
- **All Characters:** Allow the novel title to use the full heading width instead of wrapping a short two-word title into a narrow column. Remove the redundant gallery subtitle from view, reduce vertical spacing, and place sort, count and tag filter on one control row when space permits, wrapping on narrow screens. Card sizes and bookshelf geometry are unchanged.
- **Manuscript Find:** Literal case-insensitive TXT/DOCX search now collapses formatting whitespace and ignores selected invisible formatting characters within each paragraph. A sparse mapping returns highlights to the original text, including across inline markup. Punctuation and meaningful joiners remain significant; previous/next and the 10,000-result cap remain. No manuscript bytes, annotations, notes, or placed additions are modified. Native PDF Find is unchanged. The exact source of the reported Stern Lake mismatch could not be inspected; the visible phrase was tested with synthetic nonbreaking-space and other formatting variants.
- **Scope:** No navigation, Maps, Character Tree, writer storage, portable preferences, or schema changes. The navigation freeze through January 3, 2027 remains; the major map editor redesign is deferred.
- **Verification:** 228 Node checks passed (219 inherited + 9 new). Root JavaScript syntax passed. Browser acceptance was attempted but Chromium's executable is missing; rendered UI and the exact manuscript remain for Aaron’s real-device QC.

## Results

| Check | Result |
|---|---|
| Inherited Node tests | 219/219 passed |
| New targeted tests | 9/9 passed |
| Total | 228/228 passed |
| Root JS/MJS syntax | Passed |
| Browser tests | Blocked before launch; 0 checks executed |
| Release ZIP integrity and overlay | Verified against frozen v4.7.4 package during packaging |

New checks cover NBSP and formatting whitespace, case-insensitive search, invisible characters, inline text node offsets and source range accuracy, literal punctuation and regex characters, limit/order, empty query and preservation of meaningful joiners, gallery controls and fixed delete glyph markup/styles. The actual manuscript and rendered layout have not been verified.

## Install and verify

1. Keep the complete v4.7.4 application package and a separate writer-folder backup.
2. Extract the GitHub update-only ZIP over the complete v4.7.4 repository root, preserving paths. Commit and deploy via the usual GitHub process. Do not upload writer data. Refresh and confirm v4.7.5.
3. Check the X on covers, spines and character cards. Open Stern Lake and confirm the title, sort and filter, and space above the cards at your usual zoom and display width.
4. Search for the entire phrase "Mom! I found the flower" in the actual manuscript, then test case variations and next/previous. Confirm the correct highlight and unchanged annotations.
5. If regression occurs, restore the frozen v4.7.4 application. This patch does not migrate or rewrite writer data. Use a backup copy for testing.
