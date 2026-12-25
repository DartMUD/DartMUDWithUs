interface DelayedCmd {
  at: number;
  cmd: string;
}

const sec = Number(matches[1] || '0');
const cmd = (matches[2] || '').trim();

if (!cmd || !Number.isFinite(sec) || sec < 1) {
  echo('[Delay] Usage: #W<seconds> <command>  (e.g. #W4 smoke pipe)', '#f59e0b');
  return;
}

let queue: DelayedCmd[] = [];
try {
  const parsed: unknown = JSON.parse(getVar('_dm_delay_q') || '[]');
  if (Array.isArray(parsed)) queue = parsed as DelayedCmd[];
} catch { queue = []; }

queue.push({ at: Date.now() + Math.round(sec * 1000), cmd });
setVar('_dm_delay_q', JSON.stringify(queue));
echo(`[Delay] Queued "${cmd}" in ${sec}s (${queue.length} pending).`, '#94a3b8');
