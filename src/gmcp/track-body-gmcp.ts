interface CharBodyPartData {
  name?: string;
  status?: string;
  condition?: string;
}
interface CharBodyData {
  body_type?: string;
  form?: string;
  overall?: { condition?: string };
  parts?: CharBodyPartData[];
}
interface BodyPartCache {
  name: string;
  status: string;
  condition: string;
}
interface BodyCache {
  bodyType?: string;
  form?: string;
  overall: string;
  parts: BodyPartCache[];
}
interface CharStoreEntry {
  overall: number;
  session: number;
  petOverall: number;
  petSession: number;
  skills: Record<string, unknown>;
  pets: Record<string, unknown>;
  body?: BodyCache;
}

const d = (gmcp?.data && typeof gmcp.data === 'object' ? gmcp.data : null) as CharBodyData | null;
if (!d) return;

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

const bodyType = typeof d.body_type === 'string' && d.body_type.trim()
  ? d.body_type.trim().toLowerCase()
  : ch.body?.bodyType;
const bodyForm = typeof d.form === 'string' && d.form.trim()
  ? d.form.trim().toLowerCase()
  : ch.body?.form;
const overall = typeof d.overall?.condition === 'string' ? d.overall.condition.trim() : (ch.body?.overall || '');
const cleanParts: BodyPartCache[] = Array.isArray(d.parts)
  ? d.parts
      .filter((p): p is CharBodyPartData => Boolean(p && typeof p === 'object' && typeof p.name === 'string' && p.name.trim()))
      .map((p) => ({
        name: String(p.name).trim(),
        status: typeof p.status === 'string' ? p.status.trim().toLowerCase() : 'ok',
        condition: typeof p.condition === 'string' ? p.condition.trim() : '',
      }))
  : (ch.body?.parts || []);

ch.body = {
  ...(bodyType ? { bodyType } : {}),
  ...(bodyForm ? { form: bodyForm } : {}),
  overall,
  parts: cleanParts,
};
setVar('_dm_chars', JSON.stringify(store));
setVar('_gmcp_body_active', '1');

if (getVar('_dm_body_closed') === '1') return;
const bodyDock = (getVar('_dm_body_dock') || 'float') as UiPanelDock;

const EXACT_HEALTH_SEVERITY: Record<string, number> = {
  'in perfect health': 0,
  'very healthy': 10,
  'healthy': 18,
  'fairly healthy': 25,
  'not too bad': 35,
  'not feeling well': 45,
  'not in good shape': 55,
  'bad off': 65,
  'very bad off': 75,
  'terribly injured': 85,
  'almost dead': 95,
};

function severityToDartMudColors(
  severity: number,
  status: string,
): { fill: string; stroke: string } {
  if (status === 'destroyed') return { fill: '#3b0764', stroke: '#a855f7' };
  if (status === 'disabled') return { fill: '#581c87', stroke: '#c084fc' };
  if (severity <= 0) return { fill: '#166534', stroke: '#4ade80' };
  if (severity <= 18) return { fill: '#14532d', stroke: '#22c55e' };
  if (severity <= 35) return { fill: '#713f12', stroke: '#facc15' };
  if (severity <= 55) return { fill: '#854d0e', stroke: '#eab308' };
  if (severity <= 75) return { fill: '#7f1d1d', stroke: '#ef4444' };
  return { fill: '#991b1b', stroke: '#f87171' };
}

function conditionToSeverity(
  cond: string,
  status: string,
): { severity: number; bleeding: boolean; crippled: boolean; fill: string; stroke: string } {
  const s = status.toLowerCase();
  const c = cond.trim().toLowerCase();
  const bleeding = /bleed/.test(c);
  if (s === 'destroyed') {
    const colors = severityToDartMudColors(100, s);
    return { severity: 100, bleeding, crippled: true, ...colors };
  }
  let sev: number;
  if (c in EXACT_HEALTH_SEVERITY) {
    sev = EXACT_HEALTH_SEVERITY[c];
  } else if (!c) {
    sev = 0;
  } else if (/perfect|unharm|uninjur/.test(c)) {
    sev = 0;
  } else if (/almost dead|near death|mortal|dying/.test(c)) {
    sev = 95;
  } else if (/terribl|critic|sever/.test(c)) {
    sev = 85;
  } else if (/very bad/.test(c)) {
    sev = 75;
  } else if (/bad off|badly/.test(c)) {
    sev = 65;
  } else if (/not in good shape/.test(c)) {
    sev = 55;
  } else if (/not feeling well/.test(c)) {
    sev = 45;
  } else if (/not too bad/.test(c)) {
    sev = 35;
  } else if (/fairly healthy/.test(c)) {
    sev = 25;
  } else if (/very healthy/.test(c)) {
    sev = 10;
  } else if (/healthy/.test(c)) {
    sev = 18;
  } else {
    sev = 30;
  }
  if (s === 'disabled') {
    const colors = severityToDartMudColors(Math.max(sev, 80), s);
    return { severity: Math.max(sev, 80), bleeding, crippled: true, ...colors };
  }
  const colors = severityToDartMudColors(sev, s);
  return { severity: sev, bleeding, crippled: false, ...colors };
}

const KNOWN_ARCHETYPES: ReadonlySet<PaperdollArchetype> = new Set([
  'humanoid',
  'quadruped',
  'centaur',
  'dragon',
  'avian',
  'serpentine',
  'arachnid',
  'insect',
  'aquatic',
  'amorphous',
  'construct',
  'tailed_humanoid',
  'winged_humanoid',
  'pachyderm',
  'elephant',
  'braman',
  'taur',
  'draconic',
  'other',
]);

function resolveArchetype(rawType: string | undefined, parts: BodyPartCache[]): PaperdollArchetype {
  if (rawType && KNOWN_ARCHETYPES.has(rawType as PaperdollArchetype)) {
    return rawType as PaperdollArchetype;
  }
  if (parts.some((p) => /foreleg|hindleg|hind leg|front leg|back leg/i.test(p.name))) return 'quadruped';
  return 'humanoid';
}

const archetype = resolveArchetype(bodyType, cleanParts);
const partsMap: Record<string, PaperdollPartState> = {};
const layers = new Set<string>();
if (bodyType === 'tailed_humanoid') layers.add('tail');
if (bodyType === 'winged_humanoid') layers.add('wings');
if (bodyType === 'dragon' || bodyType === 'draconic') {
  layers.add('wings');
  layers.add('horns');
}
if (bodyType === 'braman' || bodyType === 'pachyderm' || bodyType === 'elephant') {
  layers.add('trunk');
}

for (const p of cleanParts) {
  const mapped = conditionToSeverity(p.condition, p.status);
  if (/wing/i.test(p.name)) layers.add('wings');
  if (/tail/i.test(p.name)) layers.add('tail');
  if (/horn|antler/i.test(p.name)) layers.add('horns');
  if (/trunk/i.test(p.name)) layers.add('trunk');
  partsMap[p.name] = {
    severity: mapped.severity,
    note: p.condition || p.status || 'ok',
    bleeding: mapped.bleeding,
    crippled: mapped.crippled,
    fill: mapped.fill,
    stroke: mapped.stroke,
  };
}

const aliases: Record<string, string | string[]> = {};
const hasPart = (re: RegExp): boolean => cleanParts.some((p) => re.test(p.name));
if (hasPart(/^head$/i)) {
  const headTargets = ['head'];
  if (!hasPart(/^neck$/i)) headTargets.push('neck');
  if (!hasPart(/horn|antler/i)) headTargets.push('horns');
  if (headTargets.length > 1) aliases['head'] = headTargets;
}
if (hasPart(/^left hand$/i) && !hasPart(/^left arm$/i)) aliases['left hand'] = ['left_hand', 'left_arm'];
if (hasPart(/^right hand$/i) && !hasPart(/^right arm$/i)) aliases['right hand'] = ['right_hand', 'right_arm'];
if (hasPart(/^left leg$/i) && !hasPart(/^left foot$/i)) aliases['left leg'] = ['left_leg', 'left_foot'];
if (hasPart(/^right leg$/i) && !hasPart(/^right foot$/i)) aliases['right leg'] = ['right_leg', 'right_foot'];
const hasTailPart = hasPart(/tail/i);
if (hasPart(/^lower body$/i)) {
  aliases['lower body'] = hasTailPart ? 'abdomen' : ['abdomen', 'tail'];
  if (hasPart(/^body$/i)) aliases['body'] = 'chest';
} else if (
  hasPart(/^body$/i) &&
  !hasPart(/^abdomen$/i) &&
  archetype !== 'amorphous' &&
  archetype !== 'construct' &&
  archetype !== 'other'
) {
  aliases['body'] = hasTailPart ? ['chest', 'abdomen'] : ['chest', 'abdomen', 'tail'];
}

const blocks: UiBlock[] = [];
if (overall) {
  const overallSev = conditionToSeverity(overall, 'ok').severity;
  const overallTone: UiTone = overallSev <= 25 ? 'emerald' : overallSev <= 55 ? 'amber' : 'rose';
  blocks.push({
    type: 'gauge',
    label: `Overall — ${overall}`,
    value: Math.max(0, 100 - overallSev),
    max: 100,
    unit: '%',
    tone: overallTone,
  });
}

const BEAR_SVG: PaperdollCustomSvg = {
  viewBox: '0 0 200 220',
  shapes: [
    { part: 'head', cx: 30, cy: 62, r: 7 },
    { part: 'head', cx: 48, cy: 60, r: 7 },
    { part: 'right_foreleg', x: 70, y: 124, width: 22, height: 56, rx: 9 },
    { part: 'right_hindleg', x: 138, y: 124, width: 24, height: 56, rx: 10 },
    {
      part: 'chest',
      d: 'M52 74 C72 56, 96 60, 108 71 C136 67, 166 80, 170 106 C172 128, 156 138, 134 136 C112 136, 82 138, 56 132 C50 124, 48 112, 52 74 Z',
    },
    { part: 'head', d: 'M14 84 C16 68, 34 62, 54 70 L56 96 C42 102, 22 100, 14 92 Z' },
    { part: 'left_foreleg', x: 56, y: 120, width: 24, height: 64, rx: 10 },
    { part: 'left_hindleg', x: 124, y: 122, width: 26, height: 62, rx: 11 },
  ],
};

const CENTAUR_SVG: PaperdollCustomSvg = {
  viewBox: '0 0 200 220',
  shapes: [
    { part: 'right_foreleg', label: 'Right Foreleg', d: 'M66 140 L79 140 L82 174 L84 198 C84 203, 81 206, 75 206 L69 206 C65 206, 65 202, 68 198 L69 174 Z' },
    { part: 'right_hindleg', label: 'Right Hind Leg', d: 'M144 138 L158 138 C163 148, 166 160, 164 172 L156 198 C155 203, 152 206, 146 206 L141 206 C137 206, 137 202, 141 198 L149 172 C151 162, 148 150, 144 138 Z' },
    { part: 'abdomen', label: 'Lower Body', d: 'M162 110 C176 112, 186 126, 184 148 C183 158, 178 164, 173 162 C175 148, 173 132, 162 124 Z' },
    { part: 'abdomen', label: 'Lower Body', d: 'M48 103 C68 100, 108 98, 142 103 C158 106, 166 116, 165 130 C164 142, 152 146, 134 144 L66 144 C50 144, 42 134, 44 118 C45 109, 46 104, 48 103 Z' },
    { part: 'left_foreleg', label: 'Left Foreleg', d: 'M50 138 L64 138 L64 174 L62 200 C62 205, 59 208, 53 208 L47 208 C43 208, 43 204, 46 200 L49 174 Z' },
    { part: 'left_hindleg', label: 'Left Hind Leg', d: 'M128 138 L143 138 C148 148, 151 160, 148 172 L139 200 C138 205, 135 208, 129 208 L123 208 C119 208, 119 204, 123 200 L133 172 C135 162, 132 150, 128 138 Z' },
    { part: 'right_hand', label: 'Right Hand', d: 'M82 61 C86 61, 89 64, 92 70 L103 95 C106 102, 104 108, 98 109 C93 110, 90 105, 88 99 L80 74 C79 67, 79 61, 82 61 Z' },
    { part: 'chest', label: 'Body', d: 'M48 59 L76 59 C80 59, 81 64, 79 73 L76 102 L48 102 L45 73 C43 64, 44 59, 48 59 Z' },
    { part: 'left_hand', label: 'Left Hand', d: 'M42 61 C38 61, 35 64, 32 70 L20 96 C17 103, 19 109, 25 110 C30 111, 33 106, 35 100 L44 74 C45 67, 45 61, 42 61 Z' },
    { part: 'head', label: 'Head', d: 'M62 18 C72 18, 76 26, 75 35 C74 41, 71 45, 68 48 L69 57 L55 57 L56 48 C53 45, 50 41, 49 35 C48 26, 52 18, 62 18 Z' },
  ],
};

const DRAGON_SVG: PaperdollCustomSvg = {
  viewBox: '0 0 200 220',
  shapes: [
    { part: 'right_wing', label: 'Right Wing', d: 'M84 106 L74 44 L102 62 L120 38 L130 68 L148 56 L132 104 Z' },
    { part: 'right_foreleg', label: 'Right Foreleg', d: 'M78 140 L91 140 L94 174 L98 196 C99 201, 95 204, 88 204 L82 204 C79 204, 79 199, 82 195 L82 174 Z' },
    { part: 'right_hindleg', label: 'Right Hind Leg', d: 'M138 140 L152 140 C158 150, 160 162, 156 174 L147 196 C145 201, 141 204, 135 204 L129 204 C126 204, 126 199, 130 195 L140 174 C143 164, 141 152, 138 140 Z' },
    { part: 'tail', label: 'Tail', d: 'M148 118 C174 114, 192 132, 188 158 C184 180, 164 190, 152 184 L145 191 L142 176 L156 174 C168 176, 176 166, 176 154 C176 138, 164 130, 146 134 Z' },
    { part: 'chest', label: 'Body', d: 'M60 112 C76 100, 108 100, 136 108 C152 113, 158 126, 152 138 C144 148, 124 148, 102 146 C80 146, 62 144, 56 132 C54 124, 55 116, 60 112 Z' },
    { part: 'left_wing', label: 'Left Wing', d: 'M88 112 L94 46 L124 68 L152 40 L158 76 L180 68 L142 114 Z' },
    { part: 'head', label: 'Head', d: 'M64 116 C54 102, 52 84, 56 68 L44 64 L22 66 C16 64, 15 56, 22 52 L42 46 L58 34 L54 46 L68 38 L64 52 C68 62, 70 84, 76 106 Z' },
    { part: 'left_foreleg', label: 'Left Foreleg', d: 'M62 136 L76 136 L75 174 L72 198 C72 203, 68 206, 61 206 L55 206 C51 206, 51 201, 55 197 L61 174 Z' },
    { part: 'left_hindleg', label: 'Left Hind Leg', d: 'M122 138 L138 138 C144 148, 146 162, 142 174 L132 198 C130 203, 126 206, 119 206 L113 206 C109 206, 109 201, 114 197 L125 174 C128 164, 126 150, 122 138 Z' },
  ],
};

const CUSTOM_SVGS: Record<string, { archetype: PaperdollArchetype; compatTypes: string[]; svg: PaperdollCustomSvg }> = {
  bear: { archetype: 'quadruped', compatTypes: ['quadruped', 'bear'], svg: BEAR_SVG },
  centaur: { archetype: 'centaur', compatTypes: ['centaur', 'taur'], svg: CENTAUR_SVG },
  taur: { archetype: 'centaur', compatTypes: ['centaur', 'taur'], svg: CENTAUR_SVG },
  dragon: { archetype: 'dragon', compatTypes: ['dragon', 'draconic'], svg: DRAGON_SVG },
  draconic: { archetype: 'dragon', compatTypes: ['dragon', 'draconic'], svg: DRAGON_SVG },
};

const customPreset = (getVar('_dm_body_custom') || '').trim().toLowerCase();
const charRace = typeof me.race === 'string' ? me.race.trim().toLowerCase() : '';
const autoCustom =
  (bodyType && CUSTOM_SVGS[bodyType]) ||
  (bodyForm && CUSTOM_SVGS[bodyForm]) ||
  (charRace && CUSTOM_SVGS[charRace] && (!bodyType || CUSTOM_SVGS[charRace].compatTypes.includes(bodyType))
    ? CUSTOM_SVGS[charRace]
    : undefined);
const activeCustom = (customPreset && CUSTOM_SVGS[customPreset]) || autoCustom;

if (activeCustom && activeCustom.archetype === 'quadruped') {
  if (!hasPart(/foreleg/i)) {
    if (hasPart(/^left hand$/i)) aliases['left hand'] = 'left_foreleg';
    if (hasPart(/^right hand$/i)) aliases['right hand'] = 'right_foreleg';
  }
  if (!hasPart(/hind\s?leg/i)) {
    if (hasPart(/^left leg$/i)) aliases['left leg'] = 'left_hindleg';
    if (hasPart(/^right leg$/i)) aliases['right leg'] = 'right_hindleg';
  }
}

function buildHumanoidSvg(activeLayers: ReadonlySet<string>): PaperdollCustomSvg {
  const shapes: PaperdollCustomShape[] = [];
  if (activeLayers.has('wings')) {
    shapes.push(
      { part: 'left_wing', label: 'Left Wing', d: 'M72 68 C44 48, 16 54, 10 86 C18 98, 42 104, 68 96 Z' },
      { part: 'right_wing', label: 'Right Wing', d: 'M128 68 C156 48, 184 54, 190 86 C182 98, 158 104, 132 96 Z' },
    );
  }
  if (activeLayers.has('tail')) {
    shapes.push({
      part: 'tail',
      label: 'Tail',
      d: 'M122 118 C144 124, 158 142, 154 162 C152 170, 144 169, 144 161 C146 146, 136 132, 120 126 Z',
    });
  }
  if (activeLayers.has('horns')) {
    shapes.push({
      part: 'horns',
      label: 'Horns',
      d: 'M86 22 C76 12, 74 6, 80 6 C84 10, 88 14, 92 18 Z M114 22 C124 12, 126 6, 120 6 C116 10, 112 14, 108 18 Z',
    });
  }
  shapes.push(
    {
      part: 'head',
      label: 'Head',
      d: 'M100 14 C113 14, 118 24, 117 34 C116 42, 112 46, 108 49 L109 58 L91 58 L92 49 C88 46, 84 42, 83 34 C82 24, 87 14, 100 14 Z',
    },
    {
      part: 'chest',
      label: 'Body',
      d: 'M74 60 L126 60 C131 60, 132 66, 130 76 L124 102 L126 122 C126 126, 122 128, 116 128 L84 128 C78 128, 74 126, 74 122 L76 102 L70 76 C68 66, 69 60, 74 60 Z',
    },
    {
      part: 'left_hand',
      label: 'Left Hand',
      d: 'M65 62 C60 62, 56 66, 54 73 L46 116 C44 126, 46 135, 53 136 C59 137, 63 131, 63 122 L68 78 C69 68, 69 62, 65 62 Z',
    },
    {
      part: 'right_hand',
      label: 'Right Hand',
      d: 'M135 62 C140 62, 144 66, 146 73 L154 116 C156 126, 154 135, 147 136 C141 137, 137 131, 137 122 L132 78 C131 68, 131 62, 135 62 Z',
    },
    {
      part: 'left_leg',
      label: 'Left Leg',
      d: 'M76 132 L96 132 C97 132, 97 136, 97 142 L95 196 C95 203, 93 207, 86 207 L73 207 C68 207, 67 202, 71 198 L75 194 L74 142 C74 136, 74 132, 76 132 Z',
    },
    {
      part: 'right_leg',
      label: 'Right Leg',
      d: 'M124 132 L104 132 C103 132, 103 136, 103 142 L105 196 C105 203, 107 207, 114 207 L127 207 C132 207, 133 202, 129 198 L125 194 L126 142 C126 136, 126 132, 124 132 Z',
    },
  );
  return { viewBox: '0 0 200 220', shapes };
}

const useDartHumanoidSvg =
  !activeCustom &&
  (archetype === 'humanoid' || archetype === 'tailed_humanoid' || archetype === 'winged_humanoid') &&
  !hasPart(/^abdomen$/i) &&
  !hasPart(/^left arm$/i) &&
  !hasPart(/^left foot$/i);

blocks.push({
  type: 'paperdoll',
  id: 'body',
  archetype: activeCustom ? activeCustom.archetype : archetype,
  ...(activeCustom
    ? { customSvg: activeCustom.svg }
    : useDartHumanoidSvg
      ? { customSvg: buildHumanoidSvg(layers) }
      : {}),
  ...(!activeCustom && !useDartHumanoidSvg && layers.size > 0 ? { layers: Array.from(layers) } : {}),
  ...(Object.keys(aliases).length > 0 ? { aliases } : {}),
  parts: partsMap,
  defaultActions: [
    { label: 'Health', send: 'health', tone: 'sky', icon: 'i-lucide-activity' },
  ],
});

ui.panel('dartmud-body', {
  title: overall ? `Body — ${overall}` : 'Body',
  icon: 'i-lucide-user',
  dock: bodyDock,
  floatPosition: 'bottom-right',
  autoFadeMs: 8000,
  idleOpacity: 0.2,
  blocks,
});
