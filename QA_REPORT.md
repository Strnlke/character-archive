# Character Bookshelf v4.5.4 — QA report
December 13, 2026 | QA candidate | Base v4.5.3

## Results

| Suite | Passed |
|---|---:|
| Node regression | 65/65 |
| New Writing Desk / combined export | 37/37 |
| Existing manuscript | 43/43 |
| Timeline | 46/46 |
| Character profiles | 21/21 |
| Character Tree | 26/26 |
| World Maps (isolated rerun) | 43/43 |
| Emergency recovery | 28/28 |
| **Total** | **309/309** |

All completed browser suites reported no page errors. Initial parallel map run interrupted after 32 passes; isolated rerun passed all 43. The earlier interrupted run is not double-counted. Test-only SHA-256 bridge and clipboard stub; no real user data used.

## New checks
- existing reader defaults and no sidecar writes on open
- Copy All captures unsaved text and whitespace without selecting it
- copy does not save or mutate draft
- clear stores empty text and exact undo copy on disk
- Undo remains available after reopening
- Undo restores cleared text and retains newly typed text
- Undo can switch back to preserved new writing
- Add dialog defaults to end and contains exact draft
- addition saves independently without clearing draft
- added text visible in combined reader
- original source bytes unchanged
- combined chapter word count includes addition
- original download returns exact untouched imported bytes
- added labels optional while text remains
- combined TXT export includes original plus added text by default
- can exclude additions from marked export
- selected reader paragraph carried into insertion dialog
- reader interleaves selected passage with original
- chapter end placements and new heading order match reader
- chapter counts include appended words in correct chapter
- combined DOCX contains new chapter and ordered additions
- combined HTML includes added chapter
- edit defaults to keeping location
- edited addition preserves location
- removing addition leaves original paragraph intact
- saved additions survive reopening
- replacement draft retains additions but does not guess placement
- combined export refuses to silently omit unplaced passages
- unplaced writing remains available for download in desk
- failed addition retains proposed copy in recovery snapshot
- failed addition does not overwrite verified copy
- retry saves one addition only
- failed clear retains both empty draft and undo copy in recovery
- recovered library restores clear undo
- recovered additions survive even without original reference
- writer backup includes addition records and undo-capable draft
- no page errors

## Limits and acceptance

- Native clipboard permission and browser download behavior in deployed Edge are unverified. No physical USB tests or real Microsoft Word printing. Existing PDF reader only; combined insertion requires readable DOCX/TXT. No full restore, large real manuscripts or real mobile acceptance. The standalone executable was not built.
- Clear/Undo uses one persistent copy, not unlimited history. Replacing a previous undo copy requires confirmation. Additions are paragraph-boundary inserts, not a rich-text editor. Added text is not indexed by existing mention/annotation tools. Source changes require review of additions before combined export. Original bytes remain untouched. The older source-notes PDF export is not the combined export.
- Keep real library backups and full v4.5.3 release. Do not test on sole copies. No multi-window editing guarantee. No changes to recovery speed, map, timeline or character functionality.
- Acceptance: in a disposable novel, copy unsaved text; clear and reopen, then undo; add text at end, chapter and before a paragraph; export combined and original; replace import and check review; exercise recovery on removable media. Approve only after hands-on verification.
