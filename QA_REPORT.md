# Character Bookshelf v4.8.4 QA Report

297/297 automated checks passed; syntax, entrypoint IDs, font file integrity and exact overlay passed; real browser acceptance pending.

## Asset locking
Lock menu combines selected lock/unlock with Lock All and Unlock All. Bulk scope is the active map only; mixed states restored with one Undo/Redo. Empty/no-op operations do not checkpoint; failed validation rolls back without false success.

## Typography and licensing
26 grouped choices; 14 bundled SIL OFL families (47 unmodified TTF faces with original notices and matching SHA-256 provenance), 12 optional device fonts with fallback, six legacy IDs preserved. No proprietary font binaries. Live picker changes and JSON validation tested.

## Export and compatibility
SVG embeds used bundled font faces and license notices; PNG and PDF use the SVG pipeline. Screen and exported appearance require desktop QC. No schema migration or global navigation changes. Older versions do not recognize new font IDs.

## Regression coverage
297 automated checks passed, including 11 new tests. The two recovered-checkpoint failures were incorrect fixtures; corrected. Source syntax, unique entrypoint IDs, license hashes, baseline and exact overlay checks pass.

## Desktop QC pending
Chromium executable target missing (exit 127); the new browser fixture was syntax-checked but not run. Real browser UI, font loading, exported typography and physical USB removal remain unverified.

## After-work smoke test
Back up the writer folder. Overlay complete v4.8.3, confirm 4.8.4; test on a spare map. Lock all, pan, undo/redo, unlock all (including terrain), relock terrain; reopen. Place and edit a label with a bundled font; test SVG/PNG/PDF exports. Wait for Saved before removing USB. Verify before rebuilding Stern Lake.
