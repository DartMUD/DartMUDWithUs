# Changelog

All notable changes to **DartMUD With Us** (`cpkg-dartmud-with-us`) are documented in this file.

## [1.5.1] - 2026-12-25

### Added
- **Interrupt-safe command queue (`/block`, `/unblock`, `/queue`):** Built on MUD With Us's native `queue.*` API with a customizable non-interrupting allowlist (`ooc`, `who`, `score`, `sc`, `health`, `time`, `date`, `help`, `show`, `skills`, `finger`, `idle`), `/block strict`, and `/block allow|disallow|allowlist|reset-allowlist`.
- **GMCP auto-block hook (`Char.Status`):** Automatically queues input when DartMUD emits `casting`/`busy`/`action` and auto-unblocks on completion or entering combat (without overriding manual `/block`).
- **MWU CI Auto-Publish workflow:** Added `.github/workflows/publish-mwu.yml` and `scripts/publish-payload.mjs` to automatically publish releases to MUD With Us Community Packages with release notes and changelog links.
- **Repository docs:** Added `LICENSE` (MIT), `CHANGELOG.md`, and expanded `README.md` as a community starter reference.

### Changed
- Increased `Recent Imps` HUD console scrollback from `10` to `100` lines to pair with MWU's flex-fill console panels.
- Updated `mwu-sandbox.d.ts` with `queue.*`, `sendNow()`, and `send(cmd, { immediate: true })` ambient types.

## [1.5.0] - 2026-12-24

### Added
- **Full DartMUDlet QoL parity (zero output regexes):**
  - `/info <skill>` & `/levels` — Current count, rank, group, exact imps to next rank, and canonical DartMUD rank bracket table.
  - `/update [pet] <skill> <count>` — Manual skill total override for self or pets with automatic `overall` re-sum.
  - `/announce [on|brief|verbose|off]` — Configurable terminal improve announcement verbosity.
  - `/chan <num|info|pause|sound|reset>` & `/cast ! <spell> [@ <pwr> [args]]` — Channelling tracker and GMCP concentration-aware repeat-practice casting (auto-pauses on low concentration or combat).
  - `/date [now] [+/-<n><h|d|m|y|rh|rd>] [common|thorpian|adachian]` — Server-exact DartMUD IC calendar math with holidays.
  - `/who [on|off|now]` — Optional 5-minute auto-`who` timer (skips while in combat).
  - `#<1-25> <cmd>` & `#W<sec> <cmd>` — Command repeat and 1-second timer-backed delayed command queue.
  - `/help [cast]` — Built-in command cheat sheet.

### Removed
- Removed the last two legacy output regex triggers (`src/triggers/track-player-skill-improve-live-fallback.ts` and `track-pet-skill-improve-live-fallback.ts`). Package is now **100% GMCP / 0 output regex triggers**.

## [1.4.0] - 2026-12-24

### Added
- **Full-width 2-column Top HUD (`/hud`):** Floating full-width dual consoles (`Chat` | `Recent Imps` with corner `Reset` button).
- **Floating Ghost Paperdoll (`/body`):** Live GMCP `Char.Body` limb & wound paperdoll with archetype support.
- **GMCP Skill List & Two-Way Self-Healing (`Char.Skills.List` + `Char.Improve`):** Canonical `NEW_SKILL_DESCS` rank bounds (`Unskilled` through `Mythic`), two-way clamp, `[Skill Sync]` visual notices with `from → to (±delta, known|assumed)`, and summed per-character `overall` vs `session` counters.
- **`/skills [refresh|filter]`** alias for querying cached GMCP skills.

## [1.3.0] - 2026-12-23

### Added
- Initial standalone TypeScript extraction of **DartMUD With Us** (`cpkg-dartmud-with-us`) with `manifest.json`, `src/gmcp/`, `src/aliases/`, `mwu-sandbox.d.ts`, and `scripts/build.mjs`.
- Core GMCP handlers (`Char.Base`, `Char.Improve`, `Comm.Channel.Text`, `Char.Status`, `Char.Vitals`), `#imps` panel, `#sc`/`#eq`/`#cast`/`#rc` aliases, and Numpad walk keybinds.
