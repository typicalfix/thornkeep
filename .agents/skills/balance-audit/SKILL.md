---
name: balance-audit
description: >-
  Audits economy, progression curves, drop rates, Combat Triangle DPS/TTK, and potential exploits in Thornkeep: Age of Embers.
  Use when the user asks to balance-check the game, hunt for exploits, review skilling curves, or inspect drop rates and endgame pacing.
---

# Balance Audit

Use this runbook to audit gameplay balance, progression curves, and exploit surfaces across **Thornkeep: Age of Embers**.

## Steps

1. **Skilling progression curve check**
   - Run the progression report:
     ```powershell
     npm run report:progression
     ```
   - Check `src/engine/progressionCurve.ts` invariants:
     - Tier 2 unlocks stay in an approachable early-game window (`Lv 10–30`, e.g. Iron `<= 20`, Briarwood/Trout `<= 22`, Moonleaf `<= 30`).
     - Unlock levels stay strictly monotonic and `<= 100`.
     - Paired Artisan skills (*Firemaking*, *Cooking*, *Smithing*) stay synced with their Gathering skills.
     - No unintended XP/sec inversions between successive tiers in the same track.

2. **Economy & exploit sweep**
   - Check for infinite material or gold loops (doubling/preservation interactions, Double Loot multiplying Heisting gold, cheap repeatable turn-ins).
   - Verify contract/bounty/order integrity:
     - Switching Bounty tiers preserves unfinished contracts in `slayerTasksByTier` (`src/engine/combatEngine.ts`) — no free rerolling.
     - Paid rerolls deduct Marks and exclude the current target (`getSlayerRerollCost`).
     - Faction kill/counter orders preserve overflow (`baseline += count * targetQty`) instead of wiping to totals.
   - Confirm Rebirth-safe upgrade pacing (`src/data/realmSystems.ts`, `src/engine/itemHelpers.ts`) — Hunting Store & Slot Empowering costs and Rebirth rank caps keep upgrades spanning multiple Rebirths.
   - Confirm low-tier logs/chests cannot bypass late-game Bonfire timers or progression gates.

3. **Combat Triangle, Safety & Drop Rates**
   - Verify Melee > Ranged > Magic > Melee DPS/TTK balance across Lv 1–100 and R0–R5 using real gear loadouts.
   - Check Boss Contract Sovereign Seal scaling (`getBossContractSealRange` in `src/data/supportSystems.ts`) matches boss difficulty.
   - Verify pet & egg isolation: Mystery Eggs (`src/data/petSystems.ts`) draw strictly from `exclusivePetIds`; wild Skill/Combat/Boss pets remain exclusive to their activities.
   - Confirm Unique & Pinnacle drops remain tight and never grant wildcard set bonuses (`src/data/items.ts`).

4. **Online / Offline parity & tests**
   - Inspect `src/engine/offlineEngine.ts` against `src/engine/skillEngine.ts` and `src/engine/combatEngine.ts` for timer, incubator, auto-equip, and passive Rep parity.
   - Run the full verification suite:
     ```powershell
     npm run typecheck; if ($LASTEXITCODE -eq 0) { npm test }
     ```

5. **Deliver findings before editing**
   - Present concrete issues, numbers, and recommended adjustments first (per `AGENTS.md`: ask via `ask_question` before changing balance values).
