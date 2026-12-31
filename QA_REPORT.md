# Character Bookshelf v4.9.2 | QA report
December 30, 2026 | Private QA candidate | Base v4.9.1 | Not deployed

| Check | Result |
|---|---|
| Automated Node regression | PASS - 359/359 (14 new) |
| Root JS/MJS syntax and HTML local references | PASS |
| Actual production SVG fixture rendering | PASS - 10 scenarios rendered in Inkscape and visually reviewed |
| Chromium desktop integration | BLOCKED - executable missing |
| Physical USB, desktop interactions and browser export | Pending local verification |

## Verified
- T and X intersections: one outer curb, neutral stock asphalt fill, uninterrupted pavement surface.
- Roundabouts: multiple approaches; old-road side contact; midroad footprint contact; separation removes the render-only connector; inspector detects connections in either placement order.
- Roads, blank Lots and Parking Lots: shared surface; rotated/custom curved contours, parking bay markings and saved objects retained.
- Railways remain independent; previously approved controls, selection, locks, smoothing and welding regressions passed.
- Editor hit targets remain independent; exports omit these hit targets. No writer data changed, no schema migration, no external dependencies added.

## Remaining checks and decisions
- Connected default asphalt colors normalize to #929ba0 for visual consistency. Custom colors and non-asphalt materials stay distinct. Pavement is composited at its earliest object layer; unusual object stacking may differ.
- Fillets and contact detection are local geometric approximations, not an engineered roundabout intersection model. Narrow/tangent connections may need adjustment. Test large maps for interactive responsiveness.
- Real Chromium desktop, physical USB, save/reopen and actual browser export fidelity remain pending; test on a disposable copy before using irreplaceable data.
