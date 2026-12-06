# Character Bookshelf v4.5.1 — QA report

December 6, 2026 | QA candidate | Base v4.5 | CB-451-001

## Results

| Suite | Passed | Scope |
|---|---:|---|
| Node regression | 65/65 | Existing data and source-level checks, version assertions updated |
| Recovery | 28/28 | Chromium with simulated filesystem and real dialog/download |
| Profile | 21/21 | Existing browser harness |
| Tree | 26/26 | Existing browser harness |
| Maps | 43/43 | Existing browser harness |
| Total | 183/183 | Checks, not physical-device certification |

Recovery coverage: cancel, protected destination, denied permission, original location/subfolder, failed write, byte mismatch, preserved pending and unsaved edits, two independent recoveries, corrupted manifest before reopen, uncompressed downloadable ZIP contents, reconnect, second incident in a recovered library, partial recovery label, and failed original retry. No page errors in completed browser harnesses. Prior regression suites were run during hotfix development; final Node and focused recovery suites were rerun after the RAM-seeding change.

## Design and safeguards

Direct copy is primary. The suggested parent folder is reusable; every attempt has a separate UTC-dated child folder with a random suffix. Failed copy attempts remain on disk and are labeled unfinished in the application. Every written file is checked byte-for-byte, with manifest last and another check before reconnecting. The new RAM snapshot is seeded from verified recovery bytes. The ordinary ZIP backup system and schema are unchanged. An optional stored (uncompressed) emergency ZIP is only a fallback and requires extraction. Download completion is not asserted by the app.

## Limits and outstanding acceptance

The native Windows Edge folder picker and physical USB failures were simulated, not reproduced on a real device. Documents protection still exists. The user creates or selects an allowed subfolder. No assurance of recovery from a closed/crashed tab, every possible failed write, or a whole 400 MB library: unchanged 384 MiB/20,000-file budget; imported manuscript copies and map source images are excluded. A partial snapshot may contain only the current writer. Clipboard success, actual original-drive reconnection, large-library resource usage, full backup/restore, live deployment, real mobile and standalone executable are unverified. Physical volume identity cannot reliably be detected from a web handle; choose a working drive. Existing direct copy can leave unfinished folders; never use them as backups.

## Chief QA acceptance steps

Back up the existing library to healthy storage and retain v4.5. Deploy the complete package to the application files (not library data). Confirm v4.5.1 footer. Use a disposable library on USB and disconnect it; select Refresh view. Choose Documents and observe the native restriction if it occurs; select/create Character Bookshelf Back-up in the picker. Confirm recovery then Continue working, open and edit a character, and verify a separate second recovery in the same parent. Test cancellation and a refused destination without losing work. Test the ZIP fallback separately if desired. Never deliberately disconnect the only copy of a real library.
