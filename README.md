# DartMUD With Us

Official TypeScript + GMCP-first DartMUD companion package for [MUD With Us](https://mudwithus.com) (`cpkg-dartmud-with-us`).

## Structure

- `manifest.json` — Package metadata, version, keybinds, variables, and item definitions pointing to `src/**/*.ts`.
- `src/gmcp/` — GMCP handlers (`Char.Base`, `Char.Improve`, `Comm.Channel.Text`, `Char.Status`, `Char.Vitals`).
- `src/triggers/` — Regex fallback triggers (player & pet skill improves).
- `src/aliases/` — Command aliases (`#imps`, `#imps top`, `#imps reset`, `#imps close`, `#sc`, `#eq`, `#cast`, `#rc`).
- `mwu-sandbox.d.ts` — Ambient TypeScript declarations for the MUD With Us QuickJS sandbox API.
- `dist/dartmud-with-us.json` — Built package bundle ready to import into MUD With Us.

## Workflow

1. Edit scripts in `src/**/*.ts` or metadata/keybinds/variables in `manifest.json`.
2. Build the importable package bundle:
   ```bash
   npm run build
   ```
3. In MUD With Us (`/play`), open **Packages → Import JSON** and select `dist/dartmud-with-us.json`.
