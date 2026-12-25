#!/usr/bin/env node
/**
 * Builds the unwrapped CommunityPackage JSON payload for
 * `PUT https://mudwithus.com/api/community-packages/<id>`
 * from dist/dartmud-with-us.json + manifest.json, injecting optional
 * release tag version, releaseNotes (<=2000 chars), and changelogUrl (<=500 chars).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const manifestPath = path.join(rootDir, 'manifest.json');
const bundlePath = path.join(rootDir, 'dist', 'dartmud-with-us.json');
const outPath = path.join(rootDir, 'dist', 'mwu-publish-payload.json');

if (!fs.existsSync(bundlePath)) {
  console.error('[ERR] Missing dist/dartmud-with-us.json — run `npm run build` first.');
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const bundle = JSON.parse(fs.readFileSync(bundlePath, 'utf8'));
const pkg = Array.isArray(bundle.packages) ? bundle.packages[0] : null;

if (!pkg) {
  console.error('[ERR] dist/dartmud-with-us.json does not contain a packages[0] entry.');
  process.exit(1);
}

const rawTag = (process.env.RELEASE_TAG || process.env.VERSION_OVERRIDE || '').trim();
const version = (rawTag ? rawTag.replace(/^v/i, '') : String(pkg.sourceVersion || manifest.version || '1.0.0')).trim().slice(0, 24);

const rawNotes = (process.env.RELEASE_NOTES || '').trim();
const releaseNotes = rawNotes ? rawNotes.slice(0, 2000) : undefined;

const rawUrl = (process.env.CHANGELOG_URL || '').trim();
const changelogUrl = rawUrl && /^https:\/\//i.test(rawUrl) ? rawUrl.slice(0, 500) : undefined;

const authorName = String(manifest.authorName || '').trim().slice(0, 80);

const payload = {
  name: pkg.name || manifest.name,
  ...(authorName ? { authorName } : {}),
  description: String(pkg.description || manifest.description || '').trim().slice(0, 500),
  version,
  mudSlug: manifest.mudSlug || null,
  triggers: Array.isArray(pkg.triggers) ? pkg.triggers : [],
  aliases: Array.isArray(pkg.aliases) ? pkg.aliases : [],
  timers: Array.isArray(pkg.timers) ? pkg.timers : [],
  keybinds: Array.isArray(pkg.keybinds) ? pkg.keybinds : [],
  gmcpHandlers: Array.isArray(pkg.gmcpHandlers) ? pkg.gmcpHandlers : [],
  eventHandlers: Array.isArray(pkg.eventHandlers) ? pkg.eventHandlers : [],
  requires: Array.isArray(pkg.requires) ? pkg.requires : [],
  variables: pkg.variables && typeof pkg.variables === 'object' ? pkg.variables : {},
  ...(releaseNotes ? { releaseNotes } : {}),
  ...(changelogUrl ? { changelogUrl } : {}),
};

fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log(
  `[OK] Wrote ${path.relative(rootDir, outPath)} `
  + `(v${payload.version} · mudSlug=${payload.mudSlug} · `
  + `${payload.gmcpHandlers.length} GMCP, ${payload.triggers.length} triggers, `
  + `${payload.aliases.length} aliases, ${payload.timers.length} timers, ${payload.keybinds.length} keybinds`
  + `${releaseNotes ? ` · releaseNotes=${releaseNotes.length}c` : ''}`
  + `${changelogUrl ? ` · changelogUrl=yes` : ''})`,
);
