# BlackDagger Web Kit · Chromium Companion

**Web Kit 2.4.2** is the optional Manifest V3 Chromium companion for **BlackDagger v3** (`3.0.0-local`). It pairs with your local BlackDagger workspace via a single-use code to show live, read-only workflow status in a popup—with zero broad website permissions—and includes an approval-gated local demonstration recorder.

## Key Capabilities

- **Least-privilege pairing**: Single-use 2-minute pairing codes from **Connections** issue scoped, in-memory API v2 read grants with instant revocation and zero access to page cookies or storage.
- **Native BlackDagger design system**: Shares the exact dark theme, authentic BlackDagger emblem, and bundled Inter fonts synced straight from `blackdagger` via `npm run sync-workspace`.
- **Approval-gated demo recorder**: Operates strictly on its bundled local demonstration page, halts on ambiguous controls, and requires explicit human approval before every single replay.
- **Reproducible packaging**: `npm run build` creates a deterministic `dist/companion.zip` from an explicit file allowlist, verified by automated unit and scenario tests (`npm test`).

## Build & Install Locally

Requires Node 22.14.0+ and Python 3.9+.

```sh
npm test
npm run build
```

Extract `dist/companion.zip` into a fresh folder and load it as an unpacked extension in a local Chromium profile. See the [Web Kit walkthrough](../blackdagger/docs/source/components/web-kit.rst) and [verified build matrix](../blackdagger/docs/source/components/build-matrix.rst) (Chromium desktop & narrow viewports verified; Firefox, Safari, and mobile browsers remain unverified).

## Pair With BlackDagger

1. Start BlackDagger (`./bin/blackdagger start-all`) and open **Connections**.
2. In the **Web Kit** card, click **Copy address**, then **Create code**.
3. Open the Web Kit popup, expand **Local pairing**, paste the address (including any base path), and enter the 2-minute single-use code.
4. Run a workflow such as **Response times** in BlackDagger, refresh the popup, and follow the run link to verify matching workflow and run IDs.

Revoking access from **Connections** immediately clears status access in the popup.

## Local Recording Demo

Click **Open recording demo** in the popup to try the isolated demonstration tab (**Reports**, **Recorder**, **Sequence**):

1. Click **Record**, interact with **Reports → This month → Assert Summary visible**, then **Stop** to review the structured draft.
2. Enter the supported command phrase in English or Turkish (the UI remains English), then choose **Approve** and **Replay once**.
3. Switching tabs, editing the draft, pausing playback, or restarting the extension worker invalidates approval automatically. Click **Revoke demo access** anytime to wipe local results.

## Keep Shared Assets in Sync

After modifying shared UI assets in `blackdagger`, run `npm run sync-workspace` with both repos side by side, review the diff, run `npm test`, and rebuild `dist/companion.zip`. Release checks verify byte-for-byte parity across shared JS, dark CSS, logo, and bundled Inter fonts.
