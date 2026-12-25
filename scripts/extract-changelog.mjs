#!/usr/bin/env node
/**
 * Extracts the Markdown release notes for a given version from CHANGELOG.md.
 * Usage:
 *   node scripts/extract-changelog.mjs 1.5.1
 *   node scripts/extract-changelog.mjs v1.5.1 --out /tmp/release-notes.md
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const changelogPath = path.join(rootDir, 'CHANGELOG.md');

const args = process.argv.slice(2);
const outIdx = args.indexOf('--out');
let outFile = '';
if (outIdx !== -1 && args[outIdx + 1]) {
  outFile = args[outIdx + 1];
  args.splice(outIdx, 2);
}

const rawVer = (args[0] || '').trim().replace(/^v/i, '');
if (!rawVer) {
  console.error('Usage: node scripts/extract-changelog.mjs <version> [--out <file>]');
  process.exit(1);
}

let extracted = '';
if (fs.existsSync(changelogPath)) {
  const md = fs.readFileSync(changelogPath, 'utf8');
  const escapedVer = rawVer.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const headerRe = new RegExp(`^##\\s+\\[?v?${escapedVer}\\]?(?:\\s*-.*)?\\s*$`, 'im');
  const match = headerRe.exec(md);
  if (match) {
    const start = match.index + match[0].length;
    const rest = md.slice(start);
    const nextHeader = rest.search(/^##\s+/m);
    extracted = (nextHeader === -1 ? rest : rest.slice(0, nextHeader)).trim();
  }
}

if (!extracted) {
  extracted = `Release v${rawVer} of DartMUD With Us.`;
}

if (outFile) {
  fs.writeFileSync(outFile, extracted + '\n', 'utf8');
} else {
  process.stdout.write(extracted + '\n');
}
