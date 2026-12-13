# QA Report — Character Bookshelf v4.5.9

## v4.5.9 — Direct Novel JSON Import & Export (QA candidate)

**December 13, 2026 | Base: complete v4.5.8 release.** The existing Import novel button accepts `.json` and `.zip` files. Choose the original `4.5.7.json` directly from Claire’s bookshelf, review and confirm. No manual compression or separate writer is necessary. On a novel’s character collection page, Export novel offers Download ZIP and Download JSON. Whole-writer backup/restore remains ZIP-only and unchanged.

Both formats share the existing selected-novel validation, duplicate checks, destination verification, rollback and recovery registration. JSON imports use a versioned bundle with a file manifest and safe paths; canonical exports preserve file bytes as UTF-8 strings or base64 and include CRC-32 per entry for accidental corruption detection. The earlier `character-bookshelf-qa-novel-bundle` version 1 is supported, including structured JSON objects, which are serialized to UTF-8 on import. That legacy format has no per-entry CRC. The source file is not modified. Arbitrary JSON and generic compressed ZIPs are not supported. JSON is limited to 48 MiB decoded payload and 64 MiB encoded file, with the existing file-count limit; use the existing ZIP option for larger novels. Actual maximum-size testing is outstanding. No change to persistent library schemas, map identities policy, separate writer restores, or original-manuscript protection.

**QA:** 143 freshly passed checks: 65 Node, 20 focused JSON browser checks, 30 existing ZIP transfer browser checks, 28 recovery browser checks. The original supplied JSON imported into a disposable Claire bookshelf; existing unrelated files stayed unchanged. Tests covered cancellation, duplicate rejection, rollback of a failed map-index write, invalid data and checksum rejection, direct JSON download, byte-preserving export/reimport, existing ZIP transfer and recovery. Two existing version-only assertions were updated to 4.5.9; other assertions retained. Browser tests use isolated Chromium, injected application scripts, simulated directory handles and a test-only SHA-256 bridge. No live Edge, physical USB, maximum-size, multi-window concurrency, standalone executable or unrelated workspace browser regression testing was performed. Retain the source and pre-update library backup. Use the GitHub Update Only package over complete v4.5.8.

**Roadmap:** v4.6 Multi-Window Workspace; v4.7 docking and ultrawide; v4.8 tentative Glass UI. No coding for these planned features in this release.

## Test evidence

- `tests/QA_NODE_RESULTS.txt`
- `tests/QA_BROWSER_RESULTS.txt`
- `tests/browser-v459-json.py` and `tests/fixtures/novel-transfer-qa.json`
- `tests/browser-v458-transfer.py` (updated to select ZIP from the export menu)
