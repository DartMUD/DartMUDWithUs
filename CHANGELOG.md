# Changelog

All notable changes to **DartMUD With Us** (`cpkg-dartmud-with-us`) are documented in this file.

## [1.0.0] - 2026-12-25

### Initial Public Release (100% GMCP · Zero Output Regex Triggers)
- **Dual-Console Top HUD (`/hud`):** Full-width floating `Chat` + `Recent Imps` (100-line scrollback) with live timestamps, rank-up highlights, and a corner session `Reset` button.
- **Floating Ghost Paperdoll (`/body`):** Live GMCP `Char.Body` limb health and wound visualization.
- **Default Inline Highlight Groups (`_inline_highlight_groups`):** Preconfigured right-click highlight groups for Allies, Enemies, DartMUD castles (Blackhold, Dismal Keep, Dawn's Glory, Silverwood Reach), and guilds (Healers Guild, Rangers of Eris, Mages Guild) — player customizations are preserved in User Variables and reversible via Reset Defaults.
- **Self-Healing Skill Counters (`Char.Skills.List` + `Char.Improve`):** Two-way clamping against canonical DartMUD rank brackets (`Unskilled` → `Mythic`), `[Skill Sync]` delta notices (`known` vs `assumed`), pet improve tracking, and summed per-character `overall` vs `session` totals.
- **Interrupt-Safe Command Queue (`/block`, `/unblock`, `/queue`):** Built on MUD With Us's native `queue.*` API with a customizable non-interrupting allowlist (`ooc`, `who`, `score`, `sc`, `health`, `time`, `date`, `help`, `show`, `skills`, `finger`, `idle`), `/block strict`, and GMCP `Char.Status` auto-block/combat-unblock hooks.
- **DartMUDlet QoL Suite:**
  - `/info <skill>` & `/levels` — Current count, rank, group, exact imps to next rank, and canonical DartMUD rank chart.
  - `/update [pet] <skill> <count>` — Manual skill total override with automatic `overall` re-sum.
  - `/announce [on|brief|verbose|off]` — Configurable improve announcement verbosity.
  - `/chan` & `/cast ! <spell> [@ <pwr> [args]]` — Channelling stats and GMCP concentration-aware repeat-practice casting.
  - `/date [now] [+/-<n><h|d|m|y|rh|rd>] [common|thorpian|adachian]` — Server-exact DartMUD IC calendar math with holidays.
  - `/who [on|off|now]` — Optional 5-minute auto-`who` (skips while in combat).
  - `#<1-25> <cmd>`, `#W<sec> <cmd>`, `#sc`, `#eq`, `#cast`, `#rc`, Numpad walk, and `/help`.
- **Automated MWU CI Publishing:** Pushing any `v*` tag automatically extracts notes from `CHANGELOG.md`, creates the GitHub Release, and publishes directly to MUD With Us Community Packages.
