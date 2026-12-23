interface VitalRule {
  field: 'hunger' | 'thirst' | 'encumbrance' | 'concentration';
  varKey: string;
  pattern: RegExp;
  label: string;
}
const d = (gmcp?.data && typeof gmcp.data === 'object' ? gmcp.data : null) as Record<string, unknown> | null;
if (!d) return;
let me: Record<string, unknown> = {};
try {
  const parsed: unknown = JSON.parse(getVar('me') || '{}');
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) me = parsed as Record<string, unknown>;
} catch { me = {}; }
if (!me.name && typeof getGmcp === 'function') {
  const base = getGmcp('Char.Base') as Record<string, unknown> | null;
  if (base && typeof base === 'object') Object.assign(me, base);
}
Object.assign(me, d);
setVar('me', JSON.stringify(me));
const checks: VitalRule[] = [
  { field: 'hunger', varKey: '_last_hunger', pattern: /starv|famish/i, label: 'Hunger' },
  { field: 'thirst', varKey: '_last_thirst', pattern: /parch|dehydrat/i, label: 'Thirst' },
  { field: 'encumbrance', varKey: '_last_enc', pattern: /overload|crush/i, label: 'Encumbrance' },
  { field: 'concentration', varKey: '_last_conc', pattern: /drain|exhaust|daze|collapse/i, label: 'Concentration' },
];
for (const rule of checks) {
  const raw = d[rule.field];
  if (typeof raw !== 'string') continue;
  const val: string = raw.trim();
  const prev: string = getVar(rule.varKey) || '';
  if (val !== prev) {
    setVar(rule.varKey, val);
    if (rule.pattern.test(val)) {
      playSound('alert');
      echo(`[Vital Warning] ${rule.label}: ${val}`, '#fbbf24');
    }
  }
}
