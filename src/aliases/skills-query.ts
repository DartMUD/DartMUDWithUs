interface SkillState {
  rank?: string;
  group?: string;
  total: number;
  session: number;
}
interface CharStoreEntry {
  skills: Record<string, SkillState>;
}

const query = (matches[1] || '').trim().toLowerCase();
if (query === 'refresh' || query === 'sync') {
  if (typeof sendGmcp === 'function') {
    sendGmcp('Char.Skills.Get', {});
    echo('[Skills] Requested fresh Char.Skills.Get from server.', '#38bdf8');
  } else {
    echo('[Skills] GMCP outbound messaging is unavailable in this session.', '#f59e0b');
  }
  return;
}

let me: Record<string, unknown> = {};
try { me = JSON.parse(getVar('me') || '{}') as Record<string, unknown>; } catch {}
const charKey = (typeof me.name === 'string' && me.name.trim() ? me.name.trim().toLowerCase() : 'default');

let store: Record<string, CharStoreEntry> = {};
try { store = JSON.parse(getVar('_dm_chars') || '{}') as Record<string, CharStoreEntry>; } catch {}
const skills = store[charKey]?.skills || {};

let entries = Object.entries(skills);
if (query) {
  entries = entries.filter(([name, st]) =>
    name.includes(query) ||
    (st.group && st.group.toLowerCase().includes(query)) ||
    (st.rank && st.rank.toLowerCase().includes(query)),
  );
}
entries.sort((a, b) => a[0].localeCompare(b[0]));

if (!entries.length) {
  echo(query ? `[Skills] No cached skills matching "${query}". Try #skills refresh.` : '[Skills] No skills cached yet. Requesting Char.Skills.Get...', '#94a3b8');
  if (!query && typeof sendGmcp === 'function') sendGmcp('Char.Skills.Get', {});
  return;
}

echo(`[Skills] ${charKey}${query ? ` (filter: ${query})` : ''} — ${entries.length} skill(s):`, '#38bdf8');
for (const [name, st] of entries) {
  const rank = st.rank || 'unknown';
  const grp = st.group ? ` (${st.group})` : '';
  const impInfo = st.total > 0 || st.session > 0 ? ` — +${st.session} sess / ${st.total} total` : '';
  echo(`  - ${name}: ${rank}${grp}${impInfo}`, '#e2e8f0');
}
