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

const resetAll = (matches[1] || '').trim().toLowerCase() === 'all';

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

ch.session = 0;
ch.petSession = 0;
if (resetAll) {
  ch.overall = 0;
  ch.petOverall = 0;
}

for (const sk of Object.values(ch.skills)) {
  if (!sk || typeof sk !== 'object') continue;
  sk.session = 0;
  if (resetAll) sk.total = 0;
}
if (!resetAll) {
  let sumOverall = 0;
  for (const sk of Object.values(ch.skills)) {
    if (sk && typeof sk === 'object') sumOverall += (sk.total || 0);
  }
  ch.overall = sumOverall;
}
for (const petSkills of Object.values(ch.pets)) {
  if (!petSkills || typeof petSkills !== 'object') continue;
  for (const ps of Object.values(petSkills)) {
    if (!ps || typeof ps !== 'object') continue;
    ps.session = 0;
    if (resetAll) ps.total = 0;
  }
}

setVar('_dm_chars', JSON.stringify(store));
setVar('session_imps', '0');
setVar('session_pet_imps', '0');
if (resetAll) {
  setVar('imps', '0');
  setVar('pet_imps', '0');
}

const sortedSkills = Object.entries(ch.skills)
  .sort((a, b) => (b[1].total - a[1].total) || a[0].localeCompare(b[0]));

function formatSkillBadge(st: SkillState): string {
  if (st.rank && st.total > 0) return `${st.rank} (${st.total})`;
  if (st.rank) return st.rank;
  if (st.total > 0) return String(st.total);
  return '';
}

const top10Items: UiListItem[] = sortedSkills
  .filter(([, st]) => st.total > 0)
  .slice(0, 10)
  .map(([k, st]) => {
    const badge = formatSkillBadge(st);
    return {
      label: k,
      ...(badge ? { badge } : {}),
      tone: 'neutral',
    };
  });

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
        { type: 'stat', label: 'Session Imps', value: '0', tone: 'emerald' },
        { type: 'stat', label: 'Overall Imps', value: String(ch.overall), tone: 'sky' },
      ],
    },
    {
      type: 'row',
      columns: 2,
      gap: 'sm',
      items: [
        { type: 'stat', label: 'Pet Session', value: '0', tone: 'violet' },
        { type: 'stat', label: 'Pet Overall', value: String(ch.petOverall), tone: 'neutral' },
      ],
    },
    { type: 'buttons', items: [{ label: 'Score', send: 'score', tone: 'sky' }, { label: 'Health', send: 'health', tone: 'emerald' }, { label: 'Reset Session', send: '#imps reset', tone: 'amber' }] },
    { type: 'list', title: 'Top Skills', items: top10Items, emptyText: 'No player improves yet.' },
    { type: 'console', id: 'feed', title: 'Live Improve Feed', maxLines: 80 },
  ],
});

if (getVar('_dm_hud_closed') !== '1') {
  const hudDock = (getVar('_dm_hud_dock') || 'float') as UiPanelDock;
  ui.panel('dartmud-hud', {
    title: 'DartMUD HUD',
    icon: 'i-lucide-layout-panel-top',
    dock: hudDock,
    floatPosition: 'top-left',
    floatWidth: 'full',
    blocks: [
      {
        type: 'row',
        columns: 2,
        gap: 'sm',
        items: [
          { type: 'console', id: 'chat', title: 'Chat', maxLines: 120 },
          {
            type: 'stack',
            bordered: false,
            overlays: [
              {
                position: 'bottom-right',
                block: {
                  type: 'buttons',
                  items: [
                    { label: 'Reset', send: '#imps reset', tone: 'amber', icon: 'i-lucide-rotate-ccw' },
                  ],
                },
              },
            ],
            items: [
              {
                type: 'console',
                id: 'imps',
                title: `Recent Imps (+0 / ${ch.overall})`,
                maxLines: 100,
              },
            ],
          },
        ],
      },
    ],
  });
  ui.append('dartmud-hud', 'imps', '--- Session imps reset ---', '#64748b');
}

if (resetAll) {
  echo(`[Imps] Cleared session AND overall counters for ${charKey} (cached skill ranks preserved).`, '#f59e0b');
} else {
  echo(`[Imps] Cleared session counters for ${charKey} (overall total: ${ch.overall} preserved).`, '#f59e0b');
}
