#!/usr/bin/env node
/**
 * Packs manifest.json + src/**\/*.ts into dist/dartmud-with-us.json
 * in the exact schema expected by MUD With Us `packagesStore.importJson()`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const manifestPath = path.join(rootDir, 'manifest.json');
const distDir = path.join(rootDir, 'dist');
const outPath = path.join(distDir, 'dartmud-with-us.json');

const verifyOnly = process.argv.includes('--verify');

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));

function hydrateItems(items = [], sectionName) {
  return items.map((item) => {
    if (!item.scriptFile) return { ...item };
    const fullPath = path.join(rootDir, item.scriptFile);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Missing scriptFile for ${sectionName} "${item.name}": ${item.scriptFile}`);
    }
    const script = fs.readFileSync(fullPath, 'utf8').trimEnd();
    const { scriptFile: _ignored, ...rest } = item;
    return { ...rest, script };
  });
}

function hydrateVariables(variables = {}, variableFiles = {}) {
  const merged = { ...variables };
  for (const [key, relPath] of Object.entries(variableFiles)) {
    const fullPath = path.join(rootDir, relPath);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Missing variableFile for "${key}": ${relPath}`);
    }
    const raw = fs.readFileSync(fullPath, 'utf8');
    const parsed = JSON.parse(raw);
    merged[key] = JSON.stringify(parsed);
  }
  return merged;
}

const now = Date.now();
const builtPackage = {
  id: manifest.id,
  name: manifest.name,
  description: manifest.description,
  enabled: manifest.enabled ?? true,
  profileId: manifest.profileId ?? null,
  gmcpHandlers: hydrateItems(manifest.gmcpHandlers, 'gmcpHandlers'),
  eventHandlers: hydrateItems(manifest.eventHandlers, 'eventHandlers'),
  triggers: hydrateItems(manifest.triggers, 'triggers'),
  aliases: hydrateItems(manifest.aliases, 'aliases'),
  timers: hydrateItems(manifest.timers, 'timers'),
  keybinds: hydrateItems(manifest.keybinds, 'keybinds'),
  requires: manifest.requires ?? [],
  variables: hydrateVariables(manifest.variables, manifest.variableFiles),
  sourcePackageId: manifest.sourcePackageId ?? manifest.id,
  sourceVersion: manifest.version,
  createdAt: now,
  updatedAt: now,
};

const bundle = {
  version: 1,
  exportedAt: new Date(now).toISOString(),
  packages: [builtPackage],
};

if (verifyOnly) {
  console.log(
    `[OK] Verified ${builtPackage.name} v${builtPackage.sourceVersion}: `
    + `${builtPackage.gmcpHandlers.length} GMCP, `
    + `${builtPackage.triggers.length} triggers, `
    + `${builtPackage.aliases.length} aliases, `
    + `${builtPackage.keybinds.length} keybinds`,
  );
  process.exit(0);
}

fs.mkdirSync(distDir, { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(bundle, null, 2) + '\n', 'utf8');
console.log(
  `[OK] Built ${path.relative(rootDir, outPath)} `
  + `(${builtPackage.name} v${builtPackage.sourceVersion} — `
  + `${builtPackage.gmcpHandlers.length} GMCP, `
  + `${builtPackage.triggers.length} triggers, `
  + `${builtPackage.aliases.length} aliases, `
  + `${builtPackage.keybinds.length} keybinds)`,
);
