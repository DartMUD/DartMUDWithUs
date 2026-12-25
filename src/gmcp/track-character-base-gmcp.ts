interface CharState extends Record<string, unknown> {
  name?: string;
}
interface SkillState {
  rank?: string;
  group?: string;
  total: number;
  session: number;
  lastAt?: number;
}
interface BodyCache {
  overall: string;
  parts: Array<{ name: string; status: string; condition: string }>;
}
interface CharStoreEntry {
  overall: number;
  session: number;
  petOverall: number;
  petSession: number;
  skills: Record<string, SkillState>;
  pets: Record<string, Record<string, { total: number; session: number }>>;
  body?: BodyCache;
}

const d = (gmcp?.data && typeof gmcp.data === 'object' ? gmcp.data : null) as CharState | null;
if (!d) return;

let me: CharState = {};
try {
  const parsed: unknown = JSON.parse(getVar('me') || '{}');
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) me = parsed as CharState;
} catch { me = {}; }
Object.assign(me, d);
setVar('me', JSON.stringify(me));

const charKey = (typeof me.name === 'string' && me.name.trim() ? me.name.trim().toLowerCase() : 'default');
let store: Record<string, CharStoreEntry> = {};
try {
  const parsed: unknown = JSON.parse(getVar('_dm_chars') || '{}');
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) store = parsed as Record<string, CharStoreEntry>;
} catch { store = {}; }

if (!store[charKey]) {
  const legacyImps = Number(getVar('imps')) || 0;
  const legacyPetImps = Number(getVar('pet_imps')) || 0;
  let legacyCounts: Record<string, number> = {};
  let legacyPetCounts: Record<string, Record<string, number>> = {};
  try { legacyCounts = JSON.parse(getVar('_imp_counts') || '{}') as Record<string, number>; } catch {}
  try { legacyPetCounts = JSON.parse(getVar('_imp_pet_counts') || '{}') as Record<string, Record<string, number>>; } catch {}

  const skills: Record<string, SkillState> = {};
  for (const [k, v] of Object.entries(legacyCounts)) {
    const n = Number(v) || 0;
    if (n > 0) skills[k] = { total: n, session: 0 };
  }
  const pets: Record<string, Record<string, { total: number; session: number }>> = {};
  for (const [pet, skMap] of Object.entries(legacyPetCounts)) {
    if (!skMap || typeof skMap !== 'object') continue;
    pets[pet] = {};
    for (const [k, v] of Object.entries(skMap)) {
      const n = Number(v) || 0;
      if (n > 0) pets[pet][k] = { total: n, session: 0 };
    }
  }
  store[charKey] = {
    overall: legacyImps,
    session: 0,
    petOverall: legacyPetImps,
    petSession: 0,
    skills,
    pets,
  };
  setVar('_dm_chars', JSON.stringify(store));
}

const ch = store[charKey];
setVar('imps', String(ch.overall || 0));
setVar('session_imps', String(ch.session || 0));
setVar('pet_imps', String(ch.petOverall || 0));
setVar('session_pet_imps', String(ch.petSession || 0));

if (typeof sendGmcp === 'function') {
  const lastSync = Number(getVar('_dm_init_sync_at')) || 0;
  const now = Date.now();
  if (now - lastSync > 5000) {
    setVar('_dm_init_sync_at', String(now));
    if (Object.keys(ch.skills || {}).length === 0) sendGmcp('Char.Skills.Get', {});
    if (!ch.body) sendGmcp('Char.Body.Get', {});
  }
}
