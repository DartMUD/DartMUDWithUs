interface CharStatusData extends Record<string, unknown> {
  in_combat?: number | boolean;
}
const d = (gmcp?.data && typeof gmcp.data === 'object' ? gmcp.data : null) as CharStatusData | null;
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
if (d.in_combat === undefined) return;
const nowCombat: '1' | '0' = Number(d.in_combat) === 1 || d.in_combat === true ? '1' : '0';
const prevCombat: string = getVar('_in_combat') || '0';
if (nowCombat !== prevCombat) {
  setVar('_in_combat', nowCombat);
  if (nowCombat === '1') {
    playSound('sword');
    echo('[Combat] Entered combat!', '#f87171');
  } else {
    echo('[Combat] Left combat.', '#94a3b8');
  }
}
