const arg = (matches[1] || '').trim().toLowerCase();
const cur = getVar('_dm_who_auto') === '1';

if (!arg) {
  echo(`[Who] Auto-who (5 min) is currently ${cur ? 'ON' : 'OFF'}. Use: /who on | off | now`, '#38bdf8');
  return;
}

if (arg === 'on') {
  setVar('_dm_who_auto', '1');
  echo('[Who] Auto-who enabled (checks every 5 minutes). Running now...', '#34d399');
  send('who');
} else if (arg === 'off') {
  setVar('_dm_who_auto', '0');
  echo('[Who] Auto-who disabled.', '#94a3b8');
} else if (arg === 'now') {
  send('who');
} else {
  echo('[Who] Usage: /who on | off | now', '#f59e0b');
}
