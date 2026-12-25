# DartMUD With Us

Official TypeScript + **100% GMCP** DartMUD companion package for [MUD With Us](https://mudwithus.com) (`cpkg-dartmud-with-us`) — **zero output regex triggers**.

## Structure

- `manifest.json` — Package metadata (`v1.5.1`), keybinds, variables, timers, and item definitions pointing to `src/**/*.ts`.
- `src/gmcp/` — 7 GMCP-native handlers (`Char.Base`, `Char.Skills.List`, `Char.Body`, `Char.Improve`, `Comm.Channel.Text`, `Char.Status`, `Char.Vitals`).
- `src/aliases/` — 21 command aliases covering HUD, paperdoll, self-healing skill counters, channelling/casting, interrupt-safe blocking, IC calendar, and utilities.
- `src/timers/` — 3 lightweight timers (1s delayed-command queue, 5s concentration-aware repeat cast, 5m auto-`who`).
- `mwu-sandbox.d.ts` — Ambient TypeScript declarations for the MUD With Us QuickJS sandbox API (`ui`, `queue`, `sendNow`, GMCP helpers).
- `dist/dartmud-with-us.json` — Built package bundle ready to import into MUD With Us.

## Key Commands

- `/hud [float|top|right|left|bottom|drawer|close]` — Toggle the full-width 2-column HUD (`Chat` | `Recent Imps` with corner `Reset`).
- `/body [float|top|right|left|bottom|drawer|close|bear|auto]` — Toggle the floating ghost `Char.Body` paperdoll.
- `/skills [refresh|filter]` · `/info <skill>` · `/levels` — Inspect GMCP skills, exact imps to next rank, and canonical DartMUD rank thresholds.
- `/imps [top|reset|reset all|close]` · `/update [pet] <skill> <count>` · `/announce [on|brief|verbose|off]` — Detailed improve panel, manual count overrides, and announcement verbosity (with two-way self-healing + `known`/`assumed` sync and summed `overall`).
- `/block [reason|strict|allowlist|allow|disallow]` · `/unblock [drop]` · `/queue [list|clear|flush]` — Interrupt-safe command queue with customizable non-interrupting allowlist and GMCP `Char.Status` auto-block hook.
- `/chan <num|info|pause|sound|reset>` · `/cast ! <spell> [@ <pwr> [args]]` · `/cast power <n>` · `/cast stop` — Channelling stats and concentration-aware repeat-practice casting.
- `/date [now] [+/-<n><h|d|m|y|rh|rd>] [common|thorpian|adachian]` — Server-exact DartMUD IC calendar math with holidays.
- `/who [on|off|now]` · `#<1-25> <cmd>` · `#W<sec> <cmd>` · `#sc` · `#eq` · `#cast <spell>` · `#rc` · `/help` — Daily-driver shortcuts & built-in command cheat sheet.

## Workflow

1. Edit scripts in `src/**/*.ts` or metadata/keybinds/variables in `manifest.json`.
2. Build and verify the importable package bundle:
   ```bash
   npm run build && npm run verify
   ```
3. In MUD With Us (`/play`), open **Packages → Import JSON** and select `dist/dartmud-with-us.json` for local testing.
4. To publish a new official release to all MWU subscribers automatically, publish a GitHub Release on `DartMUD/DartMUDWithUs` (or run **Actions → Publish to MUD With Us** manually). The workflow [`.github/workflows/publish-mwu.yml`](.github/workflows/publish-mwu.yml) builds the unwrapped Community Package payload (`scripts/publish-payload.mjs`), injects the release notes and changelog URL, and `PUT`s it to `$MWU_PUBLISH_URL` using the `MUD With Us Community Packages` GitHub Environment.
5. Run `/hud` for the dual-console top HUD, `/body` for the floating paperdoll, and `/help` for the full command list.
