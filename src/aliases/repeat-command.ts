const count = Number(matches[1] || '0');
const cmd = (matches[2] || '').trim();

if (!cmd || !Number.isInteger(count) || count < 1) {
  echo('[Repeat] Usage: #<1-25> <command>  (e.g. #3 look)', '#f59e0b');
  return;
}

const capped = Math.min(count, 25);
if (count > 25) {
  echo(`[Repeat] Capped at 25 sends per run (requested ${count}).`, '#f59e0b');
}

for (let i = 0; i < capped; i++) {
  send(cmd);
}
