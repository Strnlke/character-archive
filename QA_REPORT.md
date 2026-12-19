# Character Bookshelf v4.6.5 - QA Candidate
December 19, 2026. Base: complete v4.6.4.

## Results
- 147 automated checks passed, 0 failures, 0 skips (135 inherited, 12 added). See tests/QA_NODE_RESULTS.txt.
- Production JavaScript syntax, HTML unique IDs and local assets, full ZIP and update overlay verified.
- Chromium browser acceptance attempted: executable missing, zero completed checks. See tests/QA_BROWSER_RESULTS.txt and tests/browser-v465-pins.py. Actual browser rendering, native drag-drop and interaction remain unverified.

## Added automated checks
Bulk novel pinning includes seven unique direct workspaces, preserves legacy reader/desk refs, converts them between grouped/independent form, and handles total capacity atomically. Custom groups support mixed novels, renaming, reordering, moving members, ungrouping, removing group pins, reload, stale writer rejection and invalid membership normalization. Flat order remains compatible with legacy references. Compact date and group shelf visibility, manager DOM structure, shared toolbar member order and group expansion also checked.

## Chief QA acceptance
1. Back up complete writer library. Install update-only over v4.6.4 and refresh; confirm v4.6.5. Existing pins and their order remain.
2. Compare Recent cards at standard, ultrawide and narrow widths: uniform heights, long names truncated with full hover labels, compact month/day + time, no wrapped dates, small top-right pin toggle.
3. Manage pins > Pin novel: select a novel, Pin all workspaces. Confirm seven direct shortcuts, no duplicate if previously pinned. Repeat; try another novel. Verify explicit shortcuts bypass landing preferences. Test default 12 and all limit; existing stored limits preserved.
4. Pin as group: collect same seven shortcuts; group starts collapsed. Expand on bookshelf and toolbar. Order identical; each opens directly. Rename, reorder entire group, reorder members.
5. Custom group: select pins across two novels. Move a member to another group or Ungrouped using manager select or drag. Try dropping on group center, edges and another member. Use arrows as fallback. Ungroup preserves members; Unpin group confirms and removes references only.
6. Refresh and switch writers. Groups persist per writer/library; pin changes do not appear in content Undo. Missing item remains removable. Existing export pins retain manual/confirmed export.
7. Verify prior contextual toolbar, map navigation safeguards, manuscript and profile workflows with disposable data.

## Compatibility
Local groups are metadata only; previous version understands the flat original reference list but not grouping. Groups start collapsed after reload; per-surface expansion state is session only. A group counts as one visible shortcut; All allows the 100-reference cap. Show all sets the saved preference to All. No forced story-data migration, live data edits, multi-window or combined Writing Desk changes. Not deployed.
