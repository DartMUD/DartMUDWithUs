interface SkillState {
  rank?: string;
  group?: string;
  total: number;
  session: number;
  lastAt?: number;
}
interface CharStoreEntry {
  overall: number;
  session: number;
  petOverall: number;
  petSession: number;
  skills: Record<string, SkillState>;
  pets: Record<string, Record<string, { total: number; session: number }>>;
}

const RANK_TIERS: { name: string; short: string; min: number; max: number | null }[] = [
  { name: 'Unskilled', short: 'Unskilled', min: 0, max: 3 },
  { name: 'Tyro', short: 'Tyro', min: 4, max: 9 },
  { name: 'Novice', short: 'Novice', min: 10, max: 17 },
  { name: 'Beginner', short: 'Beginner', min: 18, max: 29 },
  { name: 'Poor', short: 'Poor', min: 30, max: 49 },
  { name: 'Not Very Good', short: 'NVG', min: 50, max: 69 },
  { name: 'Below Average', short: 'BA', min: 70, max: 89 },
  { name: 'Average', short: 'Average', min: 90, max: 109 },
  { name: 'Above Average', short: 'AA', min: 110, max: 134 },
  { name: 'Able', short: 'Able', min: 135, max: 164 },
  { name: 'Fair', short: 'Fair', min: 165, max: 199 },
  { name: 'Proficient', short: 'Proficient', min: 200, max: 239 },
  { name: 'Good', short: 'Good', min: 240, max: 284 },
  { name: 'Adroit', short: 'Adroit', min: 285, max: 334 },
  { name: 'Very Good', short: 'VG', min: 335, max: 389 },
  { name: 'Excellent', short: 'Excellent', min: 390, max: 449 },
  { name: 'Expert', short: 'Expert', min: 450, max: 514 },
  { name: 'Superb', short: 'Superb', min: 515, max: 584 },
  { name: 'Master', short: 'Master', min: 585, max: 659 },
  { name: 'Eminent', short: 'Eminent', min: 660, max: 739 },
  { name: 'Adept', short: 'Adept', min: 740, max: 824 },
  { name: 'Renowned', short: 'Renowned', min: 825, max: 919 },
  { name: 'High Master', short: 'HM', min: 920, max: 1049 },
  { name: 'Consummate', short: 'Consummate', min: 1050, max: 1199 },
  { name: 'Virtuoso', short: 'Virtuoso', min: 1200, max: 1399 },
  { name: 'Grand Master', short: 'GM', min: 1400, max: 1699 },
  { name: 'Legendary', short: 'Legendary', min: 1700, max: 9999 },
  { name: 'Mythic', short: 'Mythic', min: 10000, max: null },
];

const cmd = (matches[1] || '').trim().toLowerCase();
const query = (matches[2] || '').trim().toLowerCase();

if (cmd === 'levels') {
  echo('=== DartMUD Skill Rank Thresholds ===', '#38bdf8');
  for (let i = 0; i < RANK_TIERS.length; i += 2) {
    const a = RANK_TIERS[i];
    const b = RANK_TIERS[i + 1];
    const fmt = (t: typeof a) => {
      const range = t.max === null ? `${t.min}+` : `${t.min}-${t.max}`;
      const label = t.short !== t.name ? `${t.name} (${t.short})` : t.name;
      return `${label.padEnd(20)} ${range.padEnd(11)}`;
    };
    echo(b ? `  ${fmt(a)}  |  ${fmt(b)}` : `  ${fmt(a)}`, '#e2e8f0');
  }
  return;
}

if (!query) {
  echo('[Info] Usage: /info <skill>  or  /levels', '#94a3b8');
  return;
}

let me: Record<string, unknown> = {};
try { me = JSON.parse(getVar('me') || '{}') as Record<string, unknown>; } catch {}
const charKey = (typeof me.name === 'string' && me.name.trim() ? me.name.trim().toLowerCase() : 'default');

let store: Record<string, CharStoreEntry> = {};
try { store = JSON.parse(getVar('_dm_chars') || '{}') as Record<string, CharStoreEntry>; } catch {}
const ch = store[charKey];
if (!ch || !ch.skills) {
  echo(`[Info] No skills recorded yet for ${charKey}. Run /skills refresh first.`, '#f59e0b');
  return;
}

let keys = Object.keys(ch.skills).filter((k) => k === query);
if (keys.length === 0) {
  keys = Object.keys(ch.skills).filter((k) => k.includes(query)).sort();
}
if (keys.length === 0) {
  echo(`[Info] No skill matching "${query}" found for ${charKey}.`, '#f59e0b');
  return;
}

for (const k of keys.slice(0, 12)) {
  const sk = ch.skills[k];
  const total = sk.total || 0;
  let tierIdx = RANK_TIERS.findIndex((t) => total >= t.min && (t.max === null || total <= t.max));
  if (tierIdx < 0) tierIdx = 0;
  const cur = RANK_TIERS[tierIdx];
  const next = RANK_TIERS[tierIdx + 1];
  const rankLabel = sk.rank || cur.name;
  const grp = sk.group ? ` [${sk.group}]` : '';
  const sess = sk.session > 0 ? ` · Sess +${sk.session}` : '';
  const nextStr = next ? `${Math.max(0, next.min - total)} imps to ${next.name} (${next.min})` : 'Max tier (Mythic)';
  echo(`[Info] ${k}${grp}: ${total} imps (${rankLabel}${sess}) — ${nextStr}`, '#34d399');
}
if (keys.length > 12) {
  echo(`[Info] ...and ${keys.length - 12} more matching skills. Narrow your query.`, '#94a3b8');
}
