---
name: release-thornkeep
description: >-
  Standardized release runbook for Thornkeep: Age of Embers. Use when the user
  asks to bump the version, package Windows and Linux builds, write readable
  patch notes, tag, or publish a new beta release to GitHub (typicalfix/thornkeep).
---

# Release Thornkeep

Follow this runbook when preparing or publishing a new release of **Thornkeep: Age of Embers**.

## Safety & Standing Rules
- **Never** commit, tag, push, or publish a GitHub Release without explicit user approval.
- **Always ship both Windows & Linux** on every GitHub release (`Thornkeep-Age-of-Embers-Portable.exe` + `Thornkeep-Age-of-Embers-Linux-x86_64.AppImage`).
- **Always include all changes since the last GitHub release** — audit both `git log <last-tag>..HEAD` and `git status --short` so every pending commit and working-tree change ships in the build and appears in `CHANGELOG.md`, GitHub Release notes, and Discord patch notes.
- **Write readable, player-friendly release notes** — **one short, clear bullet point per change** (never cram multiple changes into a single long semicolon-chained bullet), grouped under clear themed headings (*Highlights*, *Balance*, *UI & QoL*, *Fixes*) in plain English with bold lead-ins, no dense summary walls, and no raw code identifiers (`BONFIRE_MAX_DURATION_MS`, `qol_auto_replant`, etc.) so both GitHub Releases and Discord embeds are effortless to scan. **Include concise reasoning behind each change (where applicable)** so players understand *why* balance, UI, and gameplay adjustments were made.
- **Never** commit `.tmp/`, `release/`, or `.~lock.*#`.
- Ensure `Thornkeep*.exe` is closed before packaging (Windows locks the executable).

## Steps

1. **Confirm scope & version**
   - Review `git status --short` AND `git log --oneline <last-tag>..HEAD` (plus `git diff --stat <last-tag>..HEAD`) so every commit and uncommitted change since the last GitHub Release is accounted for in both the release and its patch notes.
   - Confirm the target beta semver (e.g., `2.7.2-beta`).

2. **Prepare & package Windows build locally**
   - Run [prepare-release.mjs](../../../scripts/prepare-release.mjs):
     ```powershell
     npm run release:prep -- --version <ver>
     ```
     This updates `package.json` and `src/data/version.ts`, runs `typecheck`, `test`, and `build`, checks no `Thornkeep*` process is running, builds both `package:win` and `package:portable`, and prints the exact portable `.exe` byte size and **SHA-256**.
   - Note: if `tests/engine.test.ts` checks a hardcoded `APP_VERSION`, update it to `<ver>` first.

3. **Refresh visual checks (if UI/art changed)**
   - Run:
     ```powershell
     npm run verify:visual -- --scenes studio,melee,ranged,wide-woods
     ```
   - Inspect outputs in `.tmp/visual-qa/` and copy updated README screenshots into `docs/screenshots/` only if visuals materially changed.

4. **Update `CHANGELOG.md` & `README.md` with readable notes**
   - Prepend `## [<ver>] — YYYY-MM-DD` to `CHANGELOG.md` using one short, clear bullet point per individual change (no multi-change mega-bullets).
   - Update `README.md` version banner, feature counts, and Windows `.exe` SHA-256 (with a temporary note for the Linux `.AppImage` SHA-256 until CI finishes).

5. **Commit, push `main`, and push tag `v<ver>`**
   - Verify `git status --short` shows only intended source/asset/doc files.
   - Commit and push (separate from any `gh.cmd` command):
     ```powershell
     git add -A; if ($LASTEXITCODE -eq 0) { git commit -m "Release v<ver>: <short summary>"; if ($LASTEXITCODE -eq 0) { git push origin main; if ($LASTEXITCODE -eq 0) { git tag -a "v<ver>" -m "Thornkeep: Age of Embers v<ver>"; if ($LASTEXITCODE -eq 0) { git push origin "v<ver>" } } } }
     ```
   - Pushing tag `v<ver>` automatically triggers `.github/workflows/build-linux-appimage.yml` on `ubuntu-latest`.

6. **Publish GitHub Release with Windows `.exe`**
   - Write readable patch notes to `.tmp/release-notes-<ver>.md` (include *Highlights*, *Balance*, *Fixes*, *Verification*, *Downloads & SHA-256*, and *SmartScreen Note*).
   - Use the `github` skill's `gh.cmd` to publish immediately with `--latest` attaching `release/Thornkeep-Age-of-Embers-Portable.exe` so the Linux Actions workflow can attach the `.AppImage` directly to it:
     ```powershell
     & "<gh.cmd>" release create "v<ver>" "release/Thornkeep-Age-of-Embers-Portable.exe" -R typicalfix/thornkeep --title "Thornkeep: Age of Embers v<ver>" --notes-file ".tmp/release-notes-<ver>.md" --latest
     ```

7. **Wait for Linux AppImage CI, verify BOTH assets & sync Linux SHA-256**
   - Find and watch the `Build Linux AppImage` run for `v<ver>` (`gh.cmd run list` → `gh.cmd run watch <run-id> --exit-status`).
   - Confirm both `Thornkeep-Age-of-Embers-Portable.exe` and `Thornkeep-Age-of-Embers-Linux-x86_64.AppImage` are attached via `gh.cmd release view v<ver> -R typicalfix/thornkeep --json tagName,url,assets`.
   - Update `README.md` and the GitHub Release notes (`gh.cmd release edit`) with the exact Linux `.AppImage` byte size and SHA-256; commit and push `README.md` (`Docs: Update v<ver> Linux AppImage SHA-256`).
   - Confirm `Post Release Notes to Discord` (`.github/workflows/discord-release-notes.yml`) fires automatically after `Build Linux AppImage` succeeds (posts normally with notifications enabled; `allowed_mentions: { parse: [] }` stays on).
