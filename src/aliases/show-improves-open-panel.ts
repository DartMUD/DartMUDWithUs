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

let me: Record<string, unknown> = {};
try { me = JSON.parse(getVar('me') || '{}') as Record<string, unknown>; } catch {}
const charKey = (typeof me.name === 'string' && me.name.trim() ? me.name.trim().toLowerCase() : 'default');

let store: Record<string, CharStoreEntry> = {};
try { store = JSON.parse(getVar('_dm_chars') || '{}') as Record<string, CharStoreEntry>; } catch {}
const ch: CharStoreEntry = store[charKey] || { overall: 0, session: 0, petOverall: 0, petSession: 0, skills: {}, pets: {} };

const entries = Object.entries(ch.skills || {})
  .filter(([, st]) => (st.total || 0) > 0 || (st.session || 0) > 0)
  .sort((a, b) => (b[1].session - a[1].session) || (b[1].total - a[1].total) || a[0].localeCompare(b[0]));

const petNames = Object.keys(ch.pets || {}).sort();

ui.panel('dartmud-imps', {
  title: 'Skill Improves',
  icon: 'i-lucide-sparkles',
  dock: 'right',
  blocks: [
    {
      type: 'row',
      columns: 2,
      gap: 'sm',
      items: [
        { type: 'stat', label: 'Session Imps', value: String(ch.session || 0), tone: 'emerald' },
        { type: 'stat', label: 'Overall Imps', value: String(ch.overall || 0), tone: 'sky' },
      ],
    },
    {
      type: 'row',
      columns: 2,
      gap: 'sm',
      items: [
        { type: 'stat', label: 'Pet Session', value: String(ch.petSession || 0), tone: 'violet' },
        { type: 'stat', label: 'Pet Overall', value: String(ch.petOverall || 0), tone: 'neutral' },
      ],
    },
    { type: 'buttons', items: [{ label: 'Score', send: 'score', tone: 'sky' }, { label: 'Health', send: 'health', tone: 'emerald' }, { label: 'Reset Session', send: '#imps reset', tone: 'amber' }] },
    {
      type: 'list',
      title: 'Top Skills',
      items: entries.slice(0, 10).map(([k, st]) => ({
        label: k,
        detail: [st.rank, st.group].filter(Boolean).join(' · ') || undefined,
        badge: st.session > 0 ? `+${st.session} (${st.total})` : String(st.total),
        tone: st.session > 0 ? 'emerald' : 'neutral',
      })),
      emptyText: 'No player improves yet.',
    },
    { type: 'console', id: 'feed', title: 'Live Improve Feed', maxLines: 80 },
  ],
});

if (!entries.length && !petNames.length) {
  echo(`[Imps] No skill improvements recorded yet for ${charKey}. (Skill Improves panel opened)`, '#94a3b8');
} else {
  if (entries.length) {
    echo(`[Imps] ${charKey} — Session: +${ch.session || 0} | Overall: ${ch.overall || 0}`, '#34d399');
    for (const [k, st] of entries) {
      const rankTag = st.rank ? ` [${st.rank}]` : '';
      echo(`  - ${k}${rankTag}: +${st.session || 0} sess / ${st.total || 0} total`, '#e2e8f0');
    }
  }
  if (petNames.length) {
    echo(`[Imps] Pets — Session: +${ch.petSession || 0} | Overall: ${ch.petOverall || 0}`, '#c084fc');
    for (const pet of petNames) {
      const skills = Object.entries(ch.pets[pet] || {}).sort((a, b) => (b[1].session - a[1].session) || (b[1].total - a[1].total));
      for (const [k, ps] of skills) echo(`  - ${pet}: ${k} (+${ps.session || 0} / ${ps.total || 0})`, '#e9d5ff');
    }
  }
}
