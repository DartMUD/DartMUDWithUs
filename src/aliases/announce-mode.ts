const arg = (matches[1] || '').trim().toLowerCase();
const valid = ['on', 'brief', 'verbose', 'off'];
const cur = (getVar('_dm_announce') || 'on').toLowerCase();

if (!arg) {
  echo(`[Announce] Current mode: ${cur}. Options: /announce on | brief | verbose | off`, '#38bdf8');
  return;
}

if (!valid.includes(arg)) {
  echo(`[Announce] Unknown mode "${arg}". Use: on, brief, verbose, or off.`, '#f59e0b');
  return;
}

setVar('_dm_announce', arg);
const desc: Record<string, string> = {
  on: 'standard improve lines',
  brief: 'compact +skill lines',
  verbose: 'full skill, group, and imps-to-next-rank lines',
  off: 'silent in terminal (HUD & panels still update)',
};
echo(`[Announce] Improve announcements set to "${arg}" (${desc[arg]}).`, '#34d399');
