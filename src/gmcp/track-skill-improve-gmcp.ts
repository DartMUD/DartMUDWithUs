interface CharImproveData {
  skill?: string;
  who?: string;
  is_pet?: number | boolean;
  rank?: string;
  group?: string;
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

const d = (gmcp?.data && typeof gmcp.data === 'object' ? gmcp.data : null) as CharImproveData | null;
if (!d) return;
setVar('_gmcp_improve_active', '1');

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

const skill: string = String(d.skill || 'unknown').trim().toLowerCase();
const isPet: boolean = Number(d.is_pet) === 1 || d.is_pet === true;
const newRank: string | undefined = typeof d.rank === 'string' && d.rank.trim() ? d.rank.replace(/^&&\s*/, '').trim() : undefined;
const newGroup: string | undefined = typeof d.group === 'string' && d.group.trim() ? d.group.trim().toLowerCase() : undefined;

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
if (!ch.pets || typeof ch.pets !== 'object') ch.pets = {};

const now = Date.now();
const dt = new Date(now);
const hh = String(dt.getHours()).padStart(2, '0');
const mm = String(dt.getMinutes()).padStart(2, '0');
const stamp = `${hh}:${mm}`;

let feedLine = '';
let hudImpLine = '';
let feedColor = '#34d399';

if (isPet) {
  const pet: string = String(d.who || 'Pet').trim();
  ch.petOverall = (ch.petOverall || 0) + 1;
  ch.petSession = (ch.petSession || 0) + 1;
  if (!ch.pets[pet] || typeof ch.pets[pet] !== 'object') ch.pets[pet] = {};
  const prevPet = ch.pets[pet][skill] || { total: 0, session: 0 };
  ch.pets[pet][skill] = { total: prevPet.total + 1, session: prevPet.session + 1 };
  const ps = ch.pets[pet][skill];
  playSound('ping');
  feedLine = `[${stamp}] [Pet +${ch.petSession}] ${pet} — ${skill} (+${ps.session}/${ps.total})`;
  hudImpLine = `${stamp}  pet ${pet}: ${skill}  (+${ps.session} / ${ps.total})`;
  feedColor = '#c084fc';
  echo(`[Pet Imp #${ch.petOverall} | Sess +${ch.petSession}] ${pet} — ${skill}: +${ps.session} (${ps.total})`, '#c084fc');
} else {
  ch.session = (ch.session || 0) + 1;
  const prev = ch.skills[skill] || { total: 0, session: 0 };
  const prevRank = prev.rank;
  const effectiveRank = newRank || prev.rank;
  const prevBounds = getRankBounds(prevRank);
  const nextBounds = getRankBounds(effectiveRank);
  const rankChanged = Boolean(prevRank && newRank && prevRank.toLowerCase() !== newRank.toLowerCase());
  const isUpwardRankUp = Boolean(rankChanged && prevBounds && nextBounds && nextBounds[0] > prevBounds[0]);

  const rawNext = (prev.total || 0) + 1;
  let finalTotal = rawNext;
  let healMsg: { text: string; color: string } | null = null;

  if (nextBounds && effectiveRank) {
    const [minVal, maxVal] = nextBounds;
    if (rawNext < minVal) {
      finalTotal = minVal;
      const delta = finalTotal - rawNext;
      const basis = isUpwardRankUp ? 'known' : 'assumed';
      healMsg = {
        text: `[Skill Sync] ${skill} (${effectiveRank}): ${rawNext} → ${finalTotal} (+${delta}, ${basis})`,
        color: '#38bdf8',
      };
    } else if (maxVal !== null && rawNext > maxVal) {
      finalTotal = maxVal;
      const delta = finalTotal - rawNext;
      healMsg = {
        text: `[Skill Sync] ${skill} (${effectiveRank}): ${rawNext} → ${finalTotal} (${delta}, assumed)`,
        color: '#f59e0b',
      };
    }
  }

  ch.skills[skill] = {
    total: finalTotal,
    session: (prev.session || 0) + 1,
    rank: effectiveRank,
    group: newGroup || prev.group,
    lastAt: now,
  };

  let sumOverall = 0;
  for (const s of Object.values(ch.skills)) {
    if (s && typeof s === 'object') sumOverall += (s.total || 0);
  }
  ch.overall = sumOverall;

  const sk = ch.skills[skill];
  const rankTag = sk.rank ? ` [${sk.rank}]` : '';
  const announceMode = (getVar('_dm_announce') || 'on').toLowerCase();
  if (rankChanged) {
    playSound('bell');
    feedLine = `[${stamp}] ★ RANK UP: ${skill} (${prevRank} → ${newRank}) [+${sk.session}/${sk.total}]`;
    hudImpLine = `${stamp}  ★ ${skill} → ${newRank}  (+${sk.session} / ${sk.total})`;
    feedColor = '#fbbf24';
    if (announceMode !== 'off') {
      echo(`[RANK UP!] ${skill}: ${prevRank} → ${newRank} (Sess +${sk.session} / Total ${sk.total})`, '#fbbf24');
    }
  } else {
    playSound('chime');
    feedLine = `[${stamp}] [+${ch.session}] ${skill}${rankTag} (+${sk.session}/${sk.total})`;
    hudImpLine = `${stamp}  +1 ${skill}${sk.rank ? ` (${sk.rank} · +${sk.session}/${sk.total})` : ` (+${sk.session}/${sk.total})`}`;
    if (announceMode === 'brief') {
      echo(`+${skill}`, '#34d399');
    } else if (announceMode === 'verbose') {
      const grpTag = sk.group ? ` · ${sk.group}` : '';
      const nextRem = nextBounds && nextBounds[1] !== null ? ` · ${Math.max(0, (nextBounds[1] + 1) - sk.total)} to next` : '';
      echo(`[Imp #${ch.overall} | Sess +${ch.session}] ${skill}${rankTag}${grpTag}: +${sk.session} (${sk.total}${nextRem})`, '#34d399');
    } else if (announceMode !== 'off') {
      echo(`[Imp #${ch.overall} | Sess +${ch.session}] ${skill}${rankTag}: +${sk.session} (${sk.total})`, '#34d399');
    }
  }
  if (healMsg && announceMode !== 'off') {
    echo(healMsg.text, healMsg.color);
  }
}

setVar('_dm_chars', JSON.stringify(store));
setVar('imps', String(ch.overall || 0));
setVar('session_imps', String(ch.session || 0));
setVar('pet_imps', String(ch.petOverall || 0));
setVar('session_pet_imps', String(ch.petSession || 0));

const sortedSkills = Object.entries(ch.skills)
  .sort((a, b) => (b[1].session - a[1].session) || ((b[1].lastAt || 0) - (a[1].lastAt || 0)) || (b[1].total - a[1].total) || a[0].localeCompare(b[0]));

function formatSkillBadge(st: SkillState): string {
  if (st.rank && st.session > 0) return `${st.rank} (+${st.session}/${st.total})`;
  if (st.rank && st.total > 0) return `${st.rank} (${st.total})`;
  if (st.rank) return st.rank;
  if (st.session > 0) return `+${st.session} (${st.total})`;
  if (st.total > 0) return String(st.total);
  return '';
}

const top10Items: UiListItem[] = sortedSkills
  .filter(([, st]) => st.total > 0 || st.session > 0)
  .slice(0, 10)
  .map(([k, st]) => {
    const badge = formatSkillBadge(st);
    return {
      label: k,
      ...(badge ? { badge } : {}),
      tone: st.session > 0 ? 'emerald' : 'neutral',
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
        { type: 'stat', label: 'Session Imps', value: String(ch.session), tone: 'emerald' },
        { type: 'stat', label: 'Overall Imps', value: String(ch.overall), tone: 'sky' },
      ],
    },
    {
      type: 'row',
      columns: 2,
      gap: 'sm',
      items: [
        { type: 'stat', label: 'Pet Session', value: String(ch.petSession), tone: 'violet' },
        { type: 'stat', label: 'Pet Overall', value: String(ch.petOverall), tone: 'neutral' },
      ],
    },
    {
      type: 'buttons',
      items: [
        { label: 'Score', send: 'score', tone: 'sky' },
        { label: 'Health', send: 'health', tone: 'emerald' },
        { label: 'Reset Session', send: '#imps reset', tone: 'amber' },
      ],
    },
    { type: 'list', title: 'Top Skills', items: top10Items, emptyText: 'No player improves yet.' },
    { type: 'console', id: 'feed', title: 'Live Improve Feed', maxLines: 80 },
  ],
});
ui.append('dartmud-imps', 'feed', feedLine, feedColor);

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
                title: `Recent Imps (+${ch.session || 0} / ${ch.overall || 0})`,
                maxLines: 100,
              },
            ],
          },
        ],
      },
    ],
  });
  ui.append('dartmud-hud', 'imps', hudImpLine, feedColor);
}
