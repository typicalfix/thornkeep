---
name: triage-feedback
description: >-
  Standardizes triaging tester and Discord feedback batches for Thornkeep: Age of Embers.
  Use when the user shares bug reports, gameplay feedback lists, balance complaints, or UI tweak requests.
---

# Triage Feedback

Follow this workflow whenever processing a batch of player feedback or bug reports for **Thornkeep: Age of Embers**.

## Steps

1. **Batch read-only root-cause inspection**
   - Group related items (e.g., UI + engine + data for the same feature) and inspect the real source files in parallel before proposing solutions.
   - Check recent commits or `tests/engine.test.ts` if a report looks like a regression from a recent release.
   - Never assume a bug's cause from the symptom alone — confirm exact file paths, lines, and conditions.

2. **Always ask before editing code**
   - Follow `AGENTS.md`: summarize each root cause clearly in plain language.
   - Slice multi-item lists into focused batches ordered by implementation efficiency, accuracy, and shared file/subsystem overlap (separating sprite/art work or heavy engine refactors from fast UI/bug/balance passes) and present the batch plan before editing code.
   - Present **2–20 clear clickable questions** via `ask_question` covering implementation options for every item, with the recommended option first prefixed by `(Recommended)`.
   - Suggest thoughtful companion improvements (e.g., QoL safeguards, scaling fixes, or edge-case guards) before making edits.

3. **Implement cleanly in batched turns**
   - Edit related data, engine, UI, and type files together without unnecessary back-and-forth.
   - Check for side effects on existing saves, Rebirth resets, Ironman/Hardcore/Turbo modes, and Linux Electron rendering.
   - Do **not** commit, tag, package `.exe`, or push until the user explicitly asks.

4. **Add regression tests & verify**
   - Add or update focused unit tests in `tests/engine.test.ts` covering every fixed bug and new behavior.
   - Run the batched verification command (PowerShell 5.1 syntax — never `&&` or `||`):
     ```powershell
     npm run typecheck; if ($LASTEXITCODE -eq 0) { npm test; if ($LASTEXITCODE -eq 0) { npm run build } }
     ```
   - Watch for stray cloud-sync `*Edit conflict*` files if `tsc` reports duplicate symbols.

5. **Report clearly**
   - Summarize what changed with clickable file links, exact test/build results, and any notable balance shifts (e.g., updated unlock levels or reward ranges).
