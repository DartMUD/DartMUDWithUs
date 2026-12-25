interface DelayedCmd {
  at: number;
  cmd: string;
}

const raw = getVar('_dm_delay_q');
if (!raw || raw === '[]') return;

let queue: DelayedCmd[] = [];
try {
  const parsed: unknown = JSON.parse(raw);
  if (Array.isArray(parsed)) queue = parsed as DelayedCmd[];
} catch { return; }

if (queue.length === 0) return;

const now = Date.now();
const due: DelayedCmd[] = [];
const rest: DelayedCmd[] = [];

for (const item of queue) {
  if (!item || typeof item.cmd !== 'string') continue;
  if (item.at <= now) {
    due.push(item);
  } else {
    rest.push(item);
  }
}

if (due.length === 0) return;

setVar('_dm_delay_q', JSON.stringify(rest));
for (const item of due.slice(0, 25)) {
  send(item.cmd);
}
