# Character Bookshelf v4.7 - Writing Workspace Expansion

December 20, 2026. Base: complete v4.6.6. QA candidate; not deployed.

## Automated validation
- 174 checks passed, zero failures or skips: 164 inherited and 10 new.
- New tests cover one draft instance in Reader/Desk/Combined, verified saving before Reader, rejected transition on failed save, portable default/panel settings and device-only display settings, theme propagation to map iframe, width clamping, selected-only Binder sections, explicit unknown dates, genuine Word ZIP and escaped text, page breaks, capacity and changed writer/novel rejection, and read-only selected draft export.
- Browser acceptance script supplied and attempted; 0 browser checks completed (Chromium executable absent). Visual, native-browser storage, PDF rendering and physical USB checks are not verified for 4.7.
- Production JavaScript syntax, unique HTML IDs and local resource paths, ZIP CRCs, file manifest and exact update overlay verified at packaging.

## Manual acceptance
1. Back up the entire library separately. Install over v4.6.6, refresh, verify v4.7. Confirm existing pins and groups.
2. Use a disposable novel; open Manuscript, select Side by side, adjust divider and Panels, resize to 16:9 and ultrawide, then narrow window. Check the original text, typing, annotations, chapters, focus, Ctrl+S and Add to Manuscript. Return to Reader and confirm the same saved draft.
3. Toggle light/dark/system; check galleries, profiles, timeline, tree, maps, series, dialogs, both reader and desk, and existing cover and portrait geometry.
4. Export a small Binder as Word and PDF, verify contents, page breaks, optional dates, and that private drafts/added passages are absent unless explicitly checked. Confirm existing backups still work.
5. Set combined default and panel choices, verify writer setup saved to folder. Close and safely eject. On another computer open the same writer: choices/pins should travel; theme and split width remain device-local. Confirm actual saved draft is identical.
6. Test failures only against a disposable copy. No multi-window concurrent editing. Retain v4.6.6 ZIP and pre-upgrade backup.
