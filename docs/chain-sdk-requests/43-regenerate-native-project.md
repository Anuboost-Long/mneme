# Capability Request 43 — Rebuild `.chain/native` on `chain dev` when it's missing or stale

Source: mneme can't start. After chain-sdk changed locally, `npm run dev`
kept failing on the native project's TOML (`.chain/native/Cargo.toml`),
and `chain update` didn't repair it. Deleting `.chain/` to start clean
left the app with no way back: `chain dev` stops with "no .chain/native
here", and `chain update` stops with "doesn't look like a chain
init-scaffolded app". mneme is blocked on this request.

A Next.js app regenerates its framework-owned files (`.next/`,
`next-env.d.ts`) whenever they're missing or out of date, on the next
`next dev`. mneme needs the same from `.chain/native`.

## Why the app can't fix this itself

- mneme's `.gitignore` (from the scaffold) ignores `.chain/`, so
  `.chain/native` was never committed. The last copy in git is the old
  `src-tauri/` from 2026-09-17, a month behind the templates.
- The tracked `.chain/baseline/` doesn't help either: the same ignore
  rule also matches `.chain/baseline/.chain/native/`, so the native
  baseline was never committed. What git does hold is the original
  `src/pages/Home.tsx`-era scaffold.
- `Cargo.toml` and `tauri.conf.json` are "patched" files: `update`
  rebuilds them by re-patching the baseline, and `init` got that
  baseline from `create-tauri-app@latest`. Once the baseline is gone,
  nothing can produce them again.
- The app has no reason to edit `.chain/native` by hand. Its own
  settings already live in `package.json` `"chain"` (`window`,
  `permissions`, `readOnlyFolders`, `gpl`), per requests 18, 38 and 40.

## What's asked for

The exact shape is chain-sdk's contract decision. Each item is a
requirement.

- **`chain dev` and `chain build` recreate `.chain/native` when it's
  missing**, from chain-sdk's own templates plus the app's
  `package.json`. No `chain update`, no `chain init`, no baseline needed.
  A deleted `.chain/` folder comes back on the next `npm run dev`.
- **They regenerate it when it's stale**: when the chain-sdk version or
  templates it was generated from differ from the installed ones
  (including a local `file:` link to a chain-sdk checkout that changed).
  The developer never runs a separate command to pick up native template
  changes.
- **Every value that only lives in `.chain/native` today gets a home in
  `package.json`**, defaulting to what `init` writes now: `productName`,
  `version` (from `package.json`'s own), and above all the
  **`identifier`**. The identifier sets the app's data folder
  (`resolveDbPath`, `~/Library/Application Support/<identifier>`), so it
  must never change across a regenerate, or students lose their
  database. mneme's is `dev.chain.mneme`.
- **The generated project doesn't depend on `create-tauri-app@latest`'s
  current output.** The same chain-sdk version and `package.json`
  always give the same `.chain/native`.
- **Dependency versions stay pinned across a regenerate.** Today
  `Cargo.lock` lives in `.chain/native` and disappears with it. Keep it
  somewhere the app commits, or pin it from chain-sdk, so a rebuilt
  native project compiles the same crates.
- **A broken generated file is fixed, not reported.** If a file in
  `.chain/native` fails to parse (the TOML error that started this), or
  has leftover conflict markers, `chain dev` regenerates it. If it
  still fails, the error names the file and the line. Generated files
  are never 3-way merged, so there is nothing to conflict.
- **`chain update` works without `.chain/native` or `.chain/baseline`.**
  It must not exit with "doesn't look like a chain app" when
  `package.json` has a `"chain"` block or `@chain/cli` installed.
- **The scaffold's ignore rules and AGENTS.md agree.** Either the
  baseline is committed in full (`.chain/` ignored except
  `.chain/baseline/`, nested `.chain/` included), or `.chain/native` no
  longer needs a baseline. Today the template says "commit
  `.chain/baseline/`" while `.gitignore` drops part of it.
- **The shared dev build cache survives** (`~/Library/Caches/chain/target`,
  request 15). Regenerating costs at most an incremental rebuild of the
  app's own crate, not every dependency.

## Getting mneme running again

mneme has no `.chain/` folder right now. After this lands, `npm run dev`
in mneme must bring back a native project that:

- keeps the identifier `dev.chain.mneme` (the existing local database
  must open with every course intact);
- applies mneme's `package.json` `"chain"` block (overlay title bar,
  window buttons, first-paint show, microphone / system audio / speech
  permissions);
- builds against the local chain-sdk checkout (`@chain/sdk` is
  `file:../chain-sdk/packages/sdk`), the way `chain-core` was linked by
  path before.

Update mneme's `@chain/cli` / `@chain/sdk` and its `.gitignore` /
`AGENTS.md` template sections to match, and tell mneme's session what
changed.

## Not asked for

- Letting the app customize `.chain/native` by hand. Any native setting
  the app needs goes through `package.json` `"chain"`, as a new request.
