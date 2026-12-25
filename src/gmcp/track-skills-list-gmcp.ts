interface CharSkillsEntry {
  name?: string;
  rank?: string;
  group?: string;
}
interface CharSkillsListData {
  skills?: CharSkillsEntry[];
}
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

const d = (gmcp?.data && typeof gmcp.data === 'object' ? gmcp.data : null) as CharSkillsListData | null;
if (!d || !Array.isArray(d.skills)) return;

let me: Record<string, unknown> = {};
try {
  const parsed: unknown = JSON.parse(getVar('me') || '{}');
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) me = parsed as Record<string, unknown>;
} catch { me = {}; }
if (!me.name && typeof getGmcp === 'function') {
  const base = getGmcp('Char.Base') as Record<string, unknown> | null;
  if (base && typeof base === 'object') {
    Object.assign(me, base);
    setVar('me', JSON.stringify(me));
  }
}
const charKey = (typeof me.name === 'string' && me.name.trim() ? me.name.trim().toLowerCase() : 'default');

let store: Record<string, CharStoreEntry> = {};
try {
  const parsed: unknown = JSON.parse(getVar('_dm_chars') || '{}');
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) store = parsed as Record<string, CharStoreEntry>;
} catch { store = {}; }

if (!store[charKey]) {
  store[charKey] = { overall: 0, session: 0, petOverall: 0, petSession: 0, skills: {}, pets: {} };
}
const ch = store[charKey];
if (!ch.skills || typeof ch.skills !== 'object') ch.skills = {};

const SKILL_RANK_BOUNDS: Record<string, [number, number | null]> = {
  'unskilled': [0, 3],
  'tyro': [4, 9],
  'novice': [10, 17],
  'beginner': [18, 29],
  'poor': [30, 49],
  'not very good': [50, 69],
  'nvg': [50, 69],
  'below average': [70, 89],
  'ba': [70, 89],
  'average': [90, 109],
  'above average': [110, 134],
  'aa': [110, 134],
  'able': [135, 164],
  'fair': [165, 199],
  'proficient': [200, 239],
  'good': [240, 284],
  'adroit': [285, 334],
  'very good': [335, 389],
  'vg': [335, 389],
  'excellent': [390, 449],
  'expert': [450, 514],
  'superb': [515, 584],
  'master': [585, 659],
  'eminent': [660, 739],
  'one of the best': [660, 739],
  'ootb': [660, 739],
  'adept': [740, 824],
  'renowned': [825, 919],
  'one of the very best': [825, 919],
  'ootvb': [825, 919],
  'high master': [920, 1049],
  'hm': [920, 1049],
  'consummate': [1050, 1199],
  'second to none': [1050, 1199],
  'stn': [1050, 1199],
  'virtuoso': [1200, 1399],
  'grand master': [1400, 1699],
  'gm': [1400, 1699],
  'legendary': [1700, 9999],
  'mythic': [10000, null],
};

function getRankBounds(rank?: string): [number, number | null] | null {
  if (!rank) return null;
  const key = rank.replace(/^&&\s*/, '').trim().toLowerCase();
  return SKILL_RANK_BOUNDS[key] || null;
}

const seedAdjustments: { name: string; rank: string; from: number; to: number; delta: number }[] = [];
const driftAdjustments: { name: string; rank: string; from: number; to: number; delta: number }[] = [];

for (const item of d.skills) {
  if (!item || typeof item !== 'object') continue;
  const name = String(item.name || '').trim().toLowerCase();
  if (!name) continue;
  const rank = typeof item.rank === 'string' ? item.rank.replace(/^&&\s*/, '').trim() : undefined;
  const group = typeof item.group === 'string' ? item.group.trim().toLowerCase() : undefined;
  const prev = ch.skills[name] || { total: 0, session: 0 };
  const prevTotal = prev.total || 0;
  let nextTotal = prevTotal;

  const bounds = getRankBounds(rank);
  if (bounds) {
    const [minVal, maxVal] = bounds;
    if (nextTotal < minVal) {
      nextTotal = minVal;
    } else if (maxVal !== null && nextTotal > maxVal) {
      nextTotal = maxVal;
    }
  }

  if (nextTotal !== prevTotal && rank) {
    const rec = { name, rank, from: prevTotal, to: nextTotal, delta: nextTotal - prevTotal };
    if (prevTotal === 0) {
      seedAdjustments.push(rec);
    } else {
      driftAdjustments.push(rec);
    }
  }

  ch.skills[name] = {
    ...prev,
    total: nextTotal,
    ...(rank ? { rank } : {}),
    ...(group ? { group } : {}),
  };
}

let sumOverall = 0;
for (const sk of Object.values(ch.skills)) {
  if (sk && typeof sk === 'object') sumOverall += (sk.total || 0);
}
ch.overall = sumOverall;

setVar('_dm_chars', JSON.stringify(store));
setVar('imps', String(ch.overall));
setVar('_gmcp_skills_active', '1');

for (const adj of driftAdjustments) {
  const sign = adj.delta > 0 ? '+' : '';
  const color = adj.delta > 0 ? '#38bdf8' : '#f59e0b';
  echo(`[Skill Sync] ${adj.name} (${adj.rank}): ${adj.from} → ${adj.to} (${sign}${adj.delta}, assumed)`, color);
}
if (seedAdjustments.length > 0 && seedAdjustments.length <= 8) {
  for (const adj of seedAdjustments) {
    echo(`[Skill Sync] ${adj.name} (${adj.rank}): ${adj.from} → ${adj.to} (+${adj.delta}, assumed)`, '#38bdf8');
  }
} else if (seedAdjustments.length > 8) {
  const totalSeeded = seedAdjustments.reduce((acc, a) => acc + a.delta, 0);
  echo(`[Skill Sync] Seeded ${seedAdjustments.length} skills from Char.Skills.List (+${totalSeeded} total, assumed).`, '#38bdf8');
}

if (getVar('_dm_hud_closed') === '1') return;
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
              title: `Recent Imps (+${ch.session || 0} / ${ch.overall || 0})`,
              maxLines: 100,
            },
          ],
        },
      ],
    },
  ],
});
