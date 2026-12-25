interface CharStatusData extends Record<string, unknown> {
  in_combat?: number | boolean;
  busy?: number | boolean | string;
  casting?: number | boolean | string;
  action?: string;
  interruptible?: number | boolean;
}

const DEFAULT_BYPASS: string[] = [
  '^ooc\\b', '^who\\b', '^score\\b', '^sc\\b', '^health\\b',
  '^time\\b', '^date\\b', '^help\\b', '^show\\b', '^skills\\b', '^finger\\b', '^idle\\b',
];

function loadBypass(): string[] {
  const raw = getVar('_dm_block_bypass');
  if (!raw) return DEFAULT_BYPASS;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string' && x.length > 0);
  } catch {}
  return DEFAULT_BYPASS;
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

if (d.in_combat !== undefined) {
  const nowCombat: '1' | '0' = Number(d.in_combat) === 1 || d.in_combat === true ? '1' : '0';
  const prevCombat: string = getVar('_in_combat') || '0';
  if (nowCombat !== prevCombat) {
    setVar('_in_combat', nowCombat);
    if (nowCombat === '1') {
      playSound('sword');
      echo('[Combat] Entered combat!', '#f87171');
      if (typeof queue === 'object' && queue && queue.isBlocked() && getVar('_dm_auto_blocked') === '1') {
        setVar('_dm_auto_blocked', '0');
        queue.unblock(true);
        echo('[Block] Auto-unblocked due to combat.', '#f59e0b');
      }
    } else {
      echo('[Combat] Left combat.', '#94a3b8');
    }
  }
}

// Auto-block/unblock if DartMUD emits busy/casting/action in Char.Status
const hasBusyField = d.busy !== undefined || d.casting !== undefined || d.action !== undefined || d.interruptible !== undefined;
if (hasBusyField && typeof queue === 'object' && queue) {
  let busyReason = '';
  if (typeof d.casting === 'string' && d.casting.trim()) busyReason = `casting ${d.casting.trim()}`;
  else if (d.casting === true || Number(d.casting) === 1) busyReason = 'casting';
  else if (typeof d.action === 'string' && d.action.trim()) busyReason = d.action.trim();
  else if (typeof d.busy === 'string' && d.busy.trim()) busyReason = d.busy.trim();
  else if (d.busy === true || Number(d.busy) === 1 || d.interruptible === true || Number(d.interruptible) === 1) busyReason = 'busy';

  if (busyReason) {
    if (!queue.isBlocked()) {
      setVar('_dm_auto_blocked', '1');
      queue.block(busyReason, { bypass: loadBypass() });
    }
  } else if (getVar('_dm_auto_blocked') === '1' && queue.isBlocked()) {
    setVar('_dm_auto_blocked', '0');
    queue.unblock(true);
  }
}
