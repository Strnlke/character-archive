# Character Bookshelf v4.9.1 | QA report
December 29, 2026 | Private QA candidate | Base v4.9 | Not deployed

| Check | Result |
|---|---|
| Automated regression | PASS - 345/345 (13 new) |
| Root JS/MJS syntax and HTML resource references | PASS |
| Browser acceptance fixture syntax | PASS |
| Chromium runtime | BLOCKED - missing executable, exit 127 |
| Desktop visuals and USB | Pending local verification |

## Verified
- Edit body move, stationary canvas on blank B drag, explicit Space/middle mouse pan; locking and one-step undo.
- Ctrl-click geometric hit testing with rotated parking footprints and click jitter tolerance; B group-corner behavior.
- Continuous rail welding, endpoint-only topology, reversed curve preservation, shared anchors and branch/lock protection.
- Live corner smoothing, selected-corner tangent, freehand simplification, road and roundabout flare generation; traffic defaults and placement.
- Existing 332 tests remain passing with updated version and approved interaction expectations.

## Remaining checks
- Visually inspect flared shoulders, mixed road colors, roundabout entries and traffic signs at different zoom levels.
- Confirm mouse/keyboard interactions and save/reopen/export on Babynovo and main PC; do not test on irreplaceable writer data.
- Railway branches and mismatched styles remain linked independent parts. Very large track sets remain linked instead of all being welded; simplification is approximate and undoable.
- No new external assets, dependencies, schema migration or deployment. The earlier commercial licensing audit is not closed.
