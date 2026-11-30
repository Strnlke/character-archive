# Character Bookshelf v4.3.1 — QA report

**Release candidate:** Natural Geography & Placement | November 29, 2026 | Base: complete v4.3

## Results

- **54/54 Node tests passed.** 51 retained checks (version assertions updated) plus three targeted geography and placement regressions. Full output: `tests/QA_NODE_RESULTS.txt`.
- **24/24 isolated Chromium checks passed.** Actual editor markup and code loaded into an in-memory test document with simulated local folder/file handles and substitute digest when needed; not live deployment or physical storage testing. Full output: `tests/QA_BROWSER_RESULTS.txt`. Includes normal placement returning to navigation, no accidental extra placement, repeat mode and reset, roads/buildings/custom boundaries, saved-map reopening, scale, properties, undo/redo, node editing, PNG/SVG export, emergency file, 1,080-object render-only smoke fixture and zero page errors.
- **Visual review:** 120 synthetic single contours (24 seeds at five roughness levels), 12 synthetic island clusters. Contact sheets in `tutorial-assets/coastline-v431-samples.png` and `coastline-v431-clusters.png`. Sampled polygon rings checked for validity with Shapely. No production writer data used. Reference silhouettes informed broad asymmetric geography, bays, peninsulas and uneven shoreline detail; no real outlines copied into the generator. Realism remains subjective, not a geological simulation.

## Implementation decisions and limits

- Synthetic two-dimensional elevation field replaces radial harmonics. Largest valid closed contour is normalized and stored using existing coordinate format; bounded retries with an asymmetric fallback. Roughness modifies local noise; clusters have unequal sizes and separate bounds. No runtime network dependency.
- Successful object creation in Map tools exits to navigation unless Repeat placement is enabled. Repeat is unchecked by default and resets when leaving the strip. Calibration and measurement behavior, legacy pencil/text/stamps, and town rendering/templates otherwise unchanged.
- Existing stored geometry is untouched; no additional schema change. v4.3 is the intended rollback baseline. Back up first; earlier versions still reject schema 2. No automatic conversion of prior saved shapes.
- Town tools are awaiting user acceptance; prior limits remain, including road intersection cutouts for up to 64 roads / 12,000 road points, no routing graph, 2,048 points per ring/road and 200,000 expanded points per map. More detailed outlines consume more points.

## Outstanding real-world verification

Live GitHub Pages and integrated bookshelf host, physical USB, mobile, older hardware, full writer backup/restore and print/PDF, separate offline executable, and subjective geography acceptance. No public beta readiness claim. The browser harness does not establish actual hardware speed or storage integrity. No town functionality redesign in this release.

## Chief QA acceptance

Back up the writer library; preserve v4.3 ZIP. Deploy complete v4.3.1 code and hard-refresh Edge/Chrome; verify footer. Make a disposable map. Place an irregular landmass and verify pan returns; regenerate at several roughness settings, test island clusters and repeat mode (including roads/buildings), confirm closing tools resets repeat. Save/reopen and compare geometry. Check old maps remain unchanged. Test the town tools before requesting further revisions.
