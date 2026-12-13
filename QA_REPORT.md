# Character Bookshelf v4.5.5 — QA Report

December 13, 2026. QA candidate, built from the verified v4.5.4 full archive. No live deployment.

## Results

342/342 checks passed in completed suites.

| Suite | Passed |
|---|---:|
| Node regression | 65/65 |
| New manuscript workflow | 33/33 |
| Manuscript refinements | 37/37 |
| Manuscript expansion | 43/43 |
| Timeline | 46/46 |
| Character profiles | 21/21 |
| Character Tree | 26/26 |
| World Maps | 43/43 |
| Emergency recovery | 28/28 |

## Focused acceptance evidence

- Existing v4.5.4 addition loaded without migration; edited, removed, restored after reopening. Source bytes unchanged.
- Toolbar Clear All and Undo grouped at far right; custom insertion uses the actual Reader, text search, selected boundary and preview; Confirm and Cancel restore the desk.
- Failed edit and insertion writes retained the proposed bytes in memory, and retry saved exactly one change.
- Combined mentions navigated to both original and added text and refreshed on edits, removals and Undo.
- Original and extended download paths, format notice, ordering, TXT export and menu consolidation checked; legacy manuscript suites exercised Word and HTML exports and original annotations.
- Actual screenshots of disposable QA library included. No generated mockup.

## Limits and outstanding tests

Isolated Chromium loaded production HTML/CSS/JS with simulated directory and file handles, a test SHA bridge where needed, and clipboard stub in the older suite. Real GitHub Pages deployment, physical USB failures, native Edge permissions, Microsoft Word fidelity, actual mobile devices, large manuscripts, full backup/restore acceptance and standalone executable remain unverified. The first World Maps run was interrupted after 29 passing checks by the command timeout; its isolated rerun completed 43/43. This report counts completed suites once. No user library was accessed.

Extended export reconstructs text and does not guarantee original layout, tables, images or typesetting. The original downloaded file remains byte-identical. Existing annotated PDF report is original-reference-only; use Custom Export with notes and printable HTML for combined text. Custom insertion is limited to boundaries of readable original paragraphs or the end. Unplaced additions require review and are excluded from mentions until placed. Notes and highlights remain anchored to original paragraphs. One persistent addition Undo copy is retained; subsequent edits/removals can replace it. Only confirmed attempted changes are guaranteed by the tested pending-save recovery path, not unconfirmed floating editor text. Older builds are not certified to preserve the new Undo record.

## Deployment

Back up the real writer library. Use the GitHub Update Only package over complete v4.5.4, preserving paths; keep full releases for rollback. Test with a disposable library, especially remove and Undo for a pre-existing addition. Check original download against the source, compare extended text, and try physical storage failure only after backing up. No schema-version change or automatic migration. Multi-window and visual overhaul are not part of this release.
