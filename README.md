# DartMUD With Us

Official **TypeScript + 100% GMCP** companion package for playing [DartMUD](https://dartmud.com) on [MUD With Us](https://mudwithus.com) (`cpkg-dartmud-with-us`).

- **Zero output regex triggers:** Powered entirely by 7 GMCP-native handlers (`Char.Base`, `Char.Skills.List`, `Char.Body`, `Char.Improve`, `Comm.Channel.Text`, `Char.Status`, `Char.Vitals`).
- **Dual-Console Top HUD (`/hud`):** Full-width floating `Chat` + `Recent Imps` consoles with live timestamps, rank-up highlights, and a corner session `Reset` button.
- **Floating Ghost Paperdoll (`/body`):** Live GMCP `Char.Body` limb health and wound visualization.
- **Self-Healing Skill Counters:** Two-way clamping against canonical DartMUD rank brackets (`Unskilled` → `Mythic`) with visual `[Skill Sync]` delta notices (`known` vs `assumed`) and summed `overall` totals.
- **Full DartMUDlet QoL Parity:** `/block` interrupt-safe command queue with customizable allowlist, `/info`, `/levels`, `/update`, `/announce`, `/chan`, `/cast !`, `/date`, `/who`, `#<n>`, `#W<sec>`, and Numpad walk.

---

## Install (Players)

1. Open [MUD With Us](https://mudwithus.com/play) and connect to **DartMUD**.
2. Open **Packages → Community Directory**, search for **DartMUD With Us**, and click **Install**.
3. Run `/hud` to open the top HUD, `/body` for the floating paperdoll, and `/help` for all commands.

Future releases published here automatically notify installed subscribers in MWU with a live update toast and one-click upgrade modal.

---

## Command Reference

| Command | Description |
| :--- | :--- |
| `/hud [float\|top\|right\|left\|bottom\|drawer\|close]` | Open, move, or close the 2-column `Chat` + `Recent Imps` HUD |
| `/body [float\|top\|right\|left\|bottom\|drawer\|close\|bear\|auto]` | Open, dock, or close the floating `Char.Body` paperdoll |
| `/skills [refresh\|filter]` | List cached GMCP skills or force a `Char.Skills.Get` refresh |
| `/info <skill>` · `/levels` | Show skill total, rank, and exact imps to next rank / full rank chart |
| `/imps [top\|reset\|reset all\|close]` | Open detailed Skill Improves panel, view Top 10, or reset counters |
| `/update [pet] <skill> <count>` | Manually set a player or pet skill total (re-sums `overall`) |
| `/announce [on\|brief\|verbose\|off]` | Control terminal improve echo verbosity |
| `/block [reason\|strict\|allowlist\|allow\|disallow\|reset-allowlist]` | Queue outgoing commands safely with a non-interrupting allowlist |
| `/unblock [drop]` · `/queue [list\|clear\|flush]` | Flush, drop, or inspect queued commands |
| `/chan <num\|info\|pause\|sound\|reset>` | Track channelling & concentration pause settings |
| `/cast ! <spell> [@ <pwr> [args]]` · `/cast power <n>` · `/cast stop` | Concentration-aware repeat-practice casting |
| `/date [now] [+/-<n><h\|d\|m\|y\|rh\|rd>] [common\|thorpian\|adachian]` | Server-exact DartMUD IC calendar math with holidays |
| `/who [on\|off\|now]` | Toggle 5-minute auto-`who` (skips while in combat) |
| `#<1-25> <cmd>` · `#W<sec> <cmd>` | Repeat a command N times or delay it by N seconds |
| `#sc` · `#eq` · `#cast <spell>` · `#rc` | Quick `score; health`, `equipment`, cast-and-remember, repeat last cast |
| `/help [cast]` | Print the in-client command cheat sheet |

*(Most `/` commands also accept `#`, e.g. `#hud`, `#imps`, `#info`, `#date`.)*

---

## Project Layout (Starter Template for MWU Package Authors)

This repository is structured as a zero-dependency TypeScript starter template for building and auto-publishing MUD With Us packages:

```text
.
├── manifest.json              # Package metadata, item wiring, keybinds, timers, variables
├── mwu-sandbox.d.ts           # Ambient TypeScript types for MWU QuickJS sandbox IntelliSense
├── src/
│   ├── gmcp/                  # GMCP handlers (7)
│   ├── aliases/               # Command aliases (21)
│   └── timers/                # Periodic timers (3)
├── scripts/
│   ├── build.mjs              # Bundles manifest.json + src/**/*.ts -> dist/dartmud-with-us.json
│   └── publish-payload.mjs    # Builds unwrapped CommunityPackage JSON for MWU PUT API
├── dist/
│   └── dartmud-with-us.json   # Importable single-file MWU package bundle
└── .github/workflows/
    └── publish-mwu.yml        # Auto-publishes GitHub Releases to MWU Community Packages
```

### Local Development

Requires Node.js 18+ (no `npm install` required — zero external dependencies):

```bash
npm run build    # Builds dist/dartmud-with-us.json
npm run verify   # Verifies manifest and item counts
```

To test locally in MWU, open **Packages → Import JSON** in `/play` and select `dist/dartmud-with-us.json`.

### Automated Publishing via Git Tags

Pushing a version tag (`git tag v1.5.2 && git push github main --tags`) runs [`.github/workflows/publish-mwu.yml`](.github/workflows/publish-mwu.yml) in the **`MUD With Us Community Packages`** GitHub Environment with zero clicks and zero copy-pasting:

1. Runs `npm run build && npm run verify`.
2. Extracts the matching `## [<version>]` section from `CHANGELOG.md` via `scripts/extract-changelog.mjs`.
3. Automatically creates (or updates) the GitHub Release `v<version>` with those notes and attaches `dist/dartmud-with-us.json`.
4. Builds `dist/mwu-publish-payload.json` with the extracted `releaseNotes` and GitHub Release `changelogUrl`, then `PUT`s it to `${{ vars.MWU_PUBLISH_URL }}` using `${{ secrets.MWU_PUBLISH_TOKEN }}` — broadcasting a live update toast to all active subscribers.

---

## License

[MIT](LICENSE)
