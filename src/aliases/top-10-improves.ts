interface SkillState {
  rank?: string;
  group?: string;
  total: number;
  session: number;
}
interface CharStoreEntry {
  skills: Record<string, SkillState>;
}

let me: Record<string, unknown> = {};
try { me = JSON.parse(getVar('me') || '{}') as Record<string, unknown>; } catch {}
const charKey = (typeof me.name === 'string' && me.name.trim() ? me.name.trim().toLowerCase() : 'default');

let store: Record<string, CharStoreEntry> = {};
try { store = JSON.parse(getVar('_dm_chars') || '{}') as Record<string, CharStoreEntry>; } catch {}
const ch = store[charKey];
const entries = Object.entries(ch?.skills || {})
  .filter(([, st]) => (st.total || 0) > 0 || (st.session || 0) > 0)
  .sort((a, b) => (b[1].total - a[1].total) || (b[1].session - a[1].session))
  .slice(0, 10);

if (!entries.length) {
  echo(`[Imps] No player skill improvements recorded yet for ${charKey}.`, '#94a3b8');
} else {
  echo(`[Imps] Top 10 Skills (${charKey}):`, '#34d399');
  entries.forEach(([k, st], i) => {
    const rankTag = st.rank ? ` [${st.rank}]` : '';
    echo(`  ${i + 1}. ${k}${rankTag}: ${st.total} total (+${st.session} sess)`, '#e2e8f0');
  });
}
