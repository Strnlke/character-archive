# Character Bookshelf v4.6.1 — QA report

**Smart Workspaces & Settings | December 19, 2026 | Base: v4.6**
**QA candidate: 107/107 automated Node checks passed; browser acceptance outstanding.**

## Fresh results

- 97 inherited checks, 10 new focused checks. 107 passed, zero failures or skips.
- Five old expectations updated for the approved calendar behavior/version (no removed regression tests).
- New checks: calendar seed and independent browse, explicit month and all-event filtering, empty/year-only/month-only data, remembered visibility, sanitized preferences and blocked storage, viewport mode, full-detail projection, seven-click activation, book selection with no immediate repeats, simulated normalized canvas stroke redraw and clear, CSS/DOM layout constraints.
- Production scripts execute in Node VM with synthetic DOM, mocked canvas/storage and simulated file handles. The original save/readback, Undo, recovery and legacy metadata tests still pass.
- JavaScript syntax, Python browser-test syntax, local asset references, duplicate IDs and HTML structure verified. ZIP integrity and exact baseline overlay checked at packaging.
- Chromium launch attempted; missing /usr/lib/chromium/chromium (exit 127), zero actual browser checks completed. The browser suite has new real viewport, click, pointer and settings checks but remains unexecuted.

## Chief QA acceptance (not run)

1. Back up the library and test with a copy. Verify footer v4.6.1.
2. At approximately 1440/1920 CSS pixels, confirm Automatic layout is familiar; at 3440 CSS pixels check more character cards per row, four-column basic profile sections, wider fields, note cards, and no stretched bookshelf. Resize back and verify inputs stay intact and no clipping. Tree and map unchanged.
3. Confirm Manuscript reader stays readable with notes/chapter tools alongside at wide width. Toggle standalone Writing Desk and Focus Mode; enter unsaved text in a disposable draft, save/reopen, Undo, and Add to Manuscript to check original source remains untouched. Combined editor not included.
4. Open Timeline with a single-year story. Calendar visible by default; first known month shown; entire event list visible. Browse next/previous month without losing events. Choose a day, View month, then All events. Month-only and undated entries must stay unassigned. Toggle calendar and reopen.
5. Check wide Timeline calendar/list/details layout, full notes, Edit event button, floating Add Event, character filter, ordering, Hourly and Chronology Map, then shrink and verify direct editing. Check calendar date controls on narrow screen.
6. Settings: change Automatic/Standard/Expanded and hourly default, default shelf view, calendar visibility; refresh and verify same-device settings persist. Check Restore defaults and storage/recovery and About links. Try when no writer is connected.
7. Easter egg: in Settings > About, six version clicks do nothing; seventh opens simulator. Confirm real writer title, mouse and touchscreen/stylus strokes, Clear, Next book (no immediate repeat if multiple) and Close/reopen with no previous signature. Empty and single-book collections should behave sensibly. No files, signatures or external calls.
8. Verify saved writer data and current novel unaffected by layout/settings changes. Keep v4.6 for application rollback and pre-update writer backup.

No new schema migration, multi-window, OS snapping, combined Writing Desk/Reader, or Glass UI. Device preferences are browser-local, not portable across devices. Data/workspace tests are simulated; visual layout, touch, physical USB, live deployment and real browser workflow remain unverified.
