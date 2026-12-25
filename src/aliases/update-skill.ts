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

const rawArgs = (matches[1] || '').trim();
if (!rawArgs) {
  echo('[Update] Usage: /update <skill> <count>  OR  /update <pet> <skill> <count>', '#94a3b8');
  return;
}

const parts = rawArgs.split(/\s+/);
if (parts.length < 2) {
  echo('[Update] Usage: /update <skill> <count>  OR  /update <pet> <skill> <count>', '#f59e0b');
  return;
}

const countStr = parts[parts.length - 1];
const newTotal = Number(countStr);
if (!Number.isFinite(newTotal) || newTotal < 0 || !Number.isInteger(newTotal)) {
  echo(`[Update] Invalid count "${countStr}" — must be a non-negative integer.`, '#f87171');
  return;
}

let me: Record<string, unknown> = {};
try { me = JSON.parse(getVar('me') || '{}') as Record<string, unknown>; } catch {}
const charKey = (typeof me.name === 'string' && me.name.trim() ? me.name.trim().toLowerCase() : 'default');

let store: Record<string, CharStoreEntry> = {};
try { store = JSON.parse(getVar('_dm_chars') || '{}') as Record<string, CharStoreEntry>; } catch {}
if (!store[charKey]) {
  store[charKey] = { overall: 0, session: 0, petOverall: 0, petSession: 0, skills: {}, pets: {} };
}
const ch = store[charKey];
if (!ch.skills || typeof ch.skills !== 'object') ch.skills = {};
if (!ch.pets || typeof ch.pets !== 'object') ch.pets = {};

// Parse: if first token is "me" or matches charKey, it's player; if 2 tokens, it's player skill + count;
// if 3+ tokens, check if full middle string is an existing player skill first, otherwise treat token[0] as pet name.
const bodyTokens = parts.slice(0, -1);
let targetPet: string | null = null;
let skillName = '';

if (bodyTokens.length === 1) {
  skillName = bodyTokens[0].toLowerCase();
} else {
  const firstLower = bodyTokens[0].toLowerCase();
  const fullJoined = bodyTokens.join(' ').toLowerCase();
  if (firstLower === 'me' || firstLower === charKey) {
    skillName = bodyTokens.slice(1).join(' ').toLowerCase();
  } else if (ch.skills[fullJoined]) {
    skillName = fullJoined;
  } else {
    targetPet = bodyTokens[0];
    skillName = bodyTokens.slice(1).join(' ').toLowerCase();
  }
}

if (!skillName) {
  echo('[Update] Missing skill name.', '#f87171');
  return;
}

if (targetPet) {
  if (!ch.pets[targetPet] || typeof ch.pets[targetPet] !== 'object') ch.pets[targetPet] = {};
  const prev = ch.pets[targetPet][skillName] || { total: 0, session: 0 };
  const from = prev.total || 0;
  ch.pets[targetPet][skillName] = { ...prev, total: newTotal };
  let petSum = 0;
  for (const pSkills of Object.values(ch.pets)) {
    if (!pSkills || typeof pSkills !== 'object') continue;
    for (const ps of Object.values(pSkills)) {
      if (ps && typeof ps === 'object') petSum += (ps.total || 0);
    }
  }
  ch.petOverall = petSum;
  setVar('_dm_chars', JSON.stringify(store));
  setVar('pet_imps', String(ch.petOverall));
  const delta = newTotal - from;
  const sign = delta >= 0 ? '+' : '';
  echo(`[Update] Pet ${targetPet} — ${skillName}: ${from} → ${newTotal} (${sign}${delta}, manual) | Pet Overall: ${ch.petOverall}`, '#c084fc');
} else {
  const prev = ch.skills[skillName] || { total: 0, session: 0 };
  const from = prev.total || 0;
  ch.skills[skillName] = { ...prev, total: newTotal };
  let sumOverall = 0;
  for (const sk of Object.values(ch.skills)) {
    if (sk && typeof sk === 'object') sumOverall += (sk.total || 0);
  }
  ch.overall = sumOverall;
  setVar('_dm_chars', JSON.stringify(store));
  setVar('imps', String(ch.overall));
  const delta = newTotal - from;
  const sign = delta >= 0 ? '+' : '';
  echo(`[Update] ${skillName}: ${from} → ${newTotal} (${sign}${delta}, manual) | Overall: ${ch.overall}`, '#38bdf8');
}
