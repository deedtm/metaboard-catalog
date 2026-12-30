# MetaBoard Community Catalog

English | [Русский](README.ru.md)

The curated index of community-made game modules for **[MetaBoard](https://deedtm.github.io/metaboard/)**.

- **Live catalog index:** [`https://deedtm.github.io/metaboard-catalog/index.json`](https://deedtm.github.io/metaboard-catalog/index.json)
- **Developer guide:** [Creating Games for MetaBoard](https://github.com/deedtm/metaboard/blob/main/docs/dev/CREATING_GAMES.md)

## How It Works

1. The main **[MetaBoard](https://github.com/deedtm/metaboard)** repository keeps only official built-in games.
2. This repository stores the approved catalog showcase (`index.json`) — metadata, author attribution, bundle URL, and a pinned **SHA-256 checksum**.
3. Community games can be hosted in their author's own repository (recommended at scale) or kept in `games/<id>/` for official MetaBoard reference examples.
4. Every Pull Request triggers an automated review workflow that checks:
   - `index.json` schema, unique game IDs, and `author.name` (plus recommended `author.handle` / `url`)
   - Exact SHA-256 integrity of each bundle
   - Static security scan (blocks network calls, `eval`, cookies, storage access, redirects, Node APIs)
   - Runtime `validateGameModule()` contract checks across player counts & spectator view

## Reference Examples (`author: MetaBoard`)

Three starter games of escalating complexity demonstrate the exact same contract used by official MetaBoard games:

| Level | Game | What it demonstrates |
| --- | --- | --- |
| Beginner | [`connect-four`](games/connect-four/) | Grid game (default 8×8, adapts to 6×7–10×10), gravity drop, 4-in-a-row win detection, basic icon |
| Intermediate | [`corners`](games/corners/) | Multi-step selection, BFS jump chains, `flipForSeat1`, `settingsSchema`, `modeRules`, HUD, cues |
| Advanced | [`memory-duel`](games/memory-duel/) | 2–6 players, secret card hiding (`projectState`), traps mode, bonus turns, prefixed CSS styles & transitions |

## Submitting a Game

1. In `deedtm/metaboard` (after `npm ci && npm run build:packages`), scaffold, bundle, and validate your game:
   ```bash
   npm run create-game my-game
   npx esbuild ./my-game/index.ts --bundle --format=esm --platform=neutral --target=es2022 --outfile=./my-game/bundle.mjs
   npm run validate-game ./my-game/bundle.mjs
   ```
2. Host your compiled `bundle.mjs` over HTTPS with CORS enabled (e.g., GitHub Releases / GitHub Pages).
3. Fork this repository and add an entry to `index.json` with your `author.name`, `author.handle`, `bundleUrl`, and exact `sha256` printed by `validate-game`.
4. Open a Pull Request — automated checks will post a pass/fail report directly in the PR.

> **Note:** Only maintainers may set `"verified": true` on an author entry (reserved for the official `MetaBoard` account and trusted verified creators).
