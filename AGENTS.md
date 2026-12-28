---
description: Sova's Bags Foundry VTT module workflow, git release policy, and chat-button isolation guardrails.
---

# Sova's Bags — Workspace Rules

## Release & Git Workflow (Always)
- After every completed code or data change in `sovas-bags`:
  1. Bump `"version"` in `module.json` (patch increment unless requested otherwise).
  2. Run `node --check` on every modified `.mjs` file and verify modified `.json` files parse cleanly.
  3. If any file under `src/` changed, run `node build.mjs` to recompile LevelDB compendiums (if Foundry VTT holds a lock with `EBUSY`, stop and inform the user before committing `packs/`).
  4. Stage only the intentional changes (do **not** commit transient Foundry LevelDB `CURRENT` / `MANIFEST-*` churn in `packs/` when `src/` was not modified), commit with a conventional commit message, and **push to `origin main`** automatically.

## Chat Card Action Isolation
- Never reuse a feature's event-binding CSS class (e.g. `.sovahp-reroll-btn`) on another feature's chat buttons.
- Keep shared visual styling on `.sova-card-btn` and bind listeners strictly via explicit `data-*-action` attributes (e.g. `[data-sovahp-action="reroll"]`, `[data-oath-action="..."]`, `[data-hex-action="..."]`).
