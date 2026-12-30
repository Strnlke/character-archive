# CB v4.8.6 QA Report — December 29, 2026

**Private QA candidate | Base v4.8.5 | Not deployed**

| Check | Result |
|---|---|
| Automated Node regression | PASS — 317/317 (10 new) |
| All root JavaScript and ES-module syntax | PASS |
| HTML duplicate IDs and local resource references | PASS |
| Browser acceptance fixture syntax | PASS |
| Real Chromium execution | BLOCKED — executable missing, exit 127 |
| Actual Babynovo, desktop and physical USB | Pending Chief QA |

## Feature verification
- Modifier click toggles individual locked/unlocked objects, retains selection without saving; Ctrl-modified double-click does not launch Edit.
- Group move preserves road control offsets and relative positions, supports undo, redo and cancellation.
- Mixed groups cannot move or be deleted, and selected lock/unlock and delete are atomic. Unrelated objects remain untouched.
- Duplicate/clipboard produces new IDs, preserves individual geometry and locks, selects copies, and undoes in one action.
- Scaled and rotated parking spaces advance along their local width; nearby placement reverses near a canvas edge. Oversized groups receive one shared displacement.
- Prior v4.8.5 suite passes unchanged other than release-version assertions.

## Residual risks
Real browser UI and hardware testing are outstanding. Geometry-based offsets are not collision avoidance; crowded/edge/oversized copies may overlap, and text bounds are approximate. No schema change, no user writing data accessed or modified, no deployment. Commercial audit (including nested license notices) remains open; v4.9 road-network changes excluded.

## Manual test
On a disposable map, use Ctrl-click, group move, Ctrl+D repeatedly on a rotated parking space, selected lock/unlock, group copy/paste/delete and Undo; confirm Saved and reopen. Retain v4.8.5 rollback and back up writer folder first.
