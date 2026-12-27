---
name: release-thornkeep
description: >-
  Standardized release runbook for Thornkeep: Age of Embers. Use when the user
  asks to bump the version, package a portable Windows build, write patch notes,
  tag, or publish a new beta release to GitHub (typicalfix/thornkeep).
---

# Release Thornkeep

Follow this runbook when preparing or publishing a new release of **Thornkeep: Age of Embers**.

## Safety Rules
- **Never** commit, tag, push, or publish a GitHub Release without explicit user approval.
- **Never** commit `.tmp/` or `release/`.
- Ensure `Thornkeep*.exe` is closed before packaging (Windows locks the executable).

## Steps

1. **Confirm scope & version**
   - Review `git status --short` and `git log --oneline <last-tag>..HEAD` to list every change for patch notes.
   - Confirm the target beta semver (e.g., `2.3.0-beta`).

2. **Prepare & package locally**
   - Run [prepare-release.mjs](../../../scripts/prepare-release.mjs):
     ```powershell
     npm run release:prep -- --version <ver>
     ```
     This updates `package.json` and `src/data/version.ts`, runs `typecheck`, `test`, and `build`, checks no `Thornkeep*` process is running, builds both `package:win` and `package:portable`, and prints the exact portable `.exe` byte size and **SHA-256**.
   - For a fast dry-run without the portable build, pass `--skip-portable`.

3. **Refresh visual checks (if UI/art changed)**
   - Run:
     ```powershell
     npm run verify:visual -- --scenes studio,melee,ranged,wide-woods
     ```
   - Inspect outputs in `.tmp/visual-qa/` and copy updated README screenshots into `docs/screenshots/` only if visuals materially changed.

4. **Commit, tag, and publish to GitHub**
   - Verify `git status --short` shows only intended source/asset/doc files.
   - Commit and push:
     ```powershell
     git add -A
     git commit -m "Release v<ver>: <short summary>"
     git push origin main
     git tag -a "v<ver>" -m "Thornkeep: Age of Embers v<ver>"
     git push origin "v<ver>"
     ```
   - Use the `github` skill's `gh.cmd` to publish the release attaching `release/Thornkeep-Age-of-Embers-Portable.exe` with structured patch notes (Highlights, Balance/Fixes, Verification, File Size & SHA-256, and SmartScreen note).

5. **Verify**
   - Confirm the release URL, asset byte size, and `Latest` tag via `gh.cmd release view v<ver>`.
