# BlackDagger Web Kit · Chromium Companion

**Web Kit 2.4.2** is the optional Manifest V3 Chromium companion for **BlackDagger v3** portable management (API v2). Pairing grants least-privilege, read-only visibility into authorized project workflow summaries without requesting general website permissions. Recording and replay are isolated to the bundled local demonstration tab under explicit per-replay human approval.

See the [build matrix](../blackdagger/docs/source/components/build-matrix.rst) for the verified Chromium package digest. Firefox, Safari, and mobile runtimes remain unverified.

## What's New in v3

- **Least-privilege API v2 pairing**: Single-use two-minute pairing codes issued from **Connections** create in-memory read-only grants with immediate revocation and zero page cookie/storage access.
- **Unified BlackDagger design system**: Shares the authentic dark theme, BlackDagger emblem, and bundled Inter fonts synced directly from the core workspace via `npm run sync-workspace`.
- **Scoped, approval-gated demo recorder**: Records only allowlisted controls on the bundled demonstration document, halts on ambiguous controls, and requires fresh human approval before every single replay.
- **Deterministic packaging**: `npm run build` produces a reproducible `dist/companion.zip` from an explicit positive file list, verified by automated unit and UI tests.

## Build the local package

Use Node 22.14.0 and Python 3.9+ to run `npm test` and `npm run build`. Unpack `dist/companion.zip` into a fresh directory and load only that directory in a disposable Chromium profile. See the [companion walkthrough](../blackdagger/docs/source/components/web-kit.rst) in a shared checkout.

## Pair and verify a run

1. Open **Connections** in the local BlackDagger management UI.
2. Select **Copy address** in the Web Kit card, then **Create code**.
3. In the Web Kit popup, expand **Local pairing**, paste the address including its base path, and enter the single-use code within two minutes.
4. Run a template such as **Response times** in BlackDagger, open the paired popup, and follow the run link to verify matching workflow and run IDs.

Choose **Manage connections** to return to the workspace. Revoking access in BlackDagger immediately clears summary access in the popup.

## Record the bundled demonstration

Select **Open recording demo** to open the bundled local workspace tab (**Reports**, **Recorder**, and **Sequence**). No external website permissions are requested.

1. Choose **Record**, interact with **Reports**, **This month**, and **Assert Summary visible**, then **Stop** to inspect the structured draft.
2. Enter the supported local command phrase in English or Turkish (the interface stays strictly English), then choose **Approve** and **Replay once**.
3. Changing tabs, editing the draft, pausing playback, or restarting the extension worker clears approval and requires a fresh decision. Select **Revoke demo access** at any time to clear the draft and local results.

## Keep the shared theme in sync

After changing shared UI assets in `blackdagger`, run `npm run sync-workspace` with both repositories checked out side by side, review the diff, run `npm test`, and rebuild `dist/companion.zip`. Release parity checks compare the shared JavaScript, dark CSS, BlackDagger logo, four local Inter font files, and license byte-for-byte with `blackdagger`.
