const DEFAULT_BYPASS: string[] = [
  '^ooc\\b',
  '^who\\b',
  '^score\\b',
  '^sc\\b',
  '^health\\b',
  '^time\\b',
  '^date\\b',
  '^help\\b',
  '^show\\b',
  '^skills\\b',
  '^finger\\b',
  '^idle\\b',
];

function loadBypass(): string[] {
  const raw = getVar('_dm_block_bypass');
  if (!raw) return DEFAULT_BYPASS.slice();
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string' && x.length > 0);
  } catch {}
  return DEFAULT_BYPASS.slice();
}

function normalizePattern(input: string): string {
  const trimmed = input.trim();
  // Plain word like "tell" becomes "^tell\\b"
  if (/^[a-zA-Z0-9_-]+$/.test(trimmed)) return `^${trimmed.toLowerCase()}\\b`;
  return trimmed;
}

if (typeof queue !== 'object' || !queue) {
  echo('[Block] MWU command queue API is not available in this client version. Refresh MWU to update.', '#f87171');
  return;
}

const cmd = (matches[1] || '').trim().toLowerCase();
const rest = (matches[2] || '').trim();

if (cmd === 'block') {
  const tokens = rest ? rest.split(/\s+/) : [];
  const sub = (tokens[0] || '').toLowerCase();

  if (sub === 'allowlist' || sub === 'bypass') {
    const list = loadBypass();
    echo(`[Block] Non-interrupting allowlist (${list.length}): ${list.length ? list.join(', ') : '(empty)'}`, '#38bdf8');
    echo('  Edit with: /block allow <cmd|regex>  |  /block disallow <cmd|regex>  |  /block reset-allowlist', '#94a3b8');
    return;
  }

  if (sub === 'allow' && tokens.length >= 2) {
    const pat = normalizePattern(tokens.slice(1).join(' '));
    const list = loadBypass();
    if (!list.includes(pat)) {
      list.push(pat);
      setVar('_dm_block_bypass', JSON.stringify(list));
    }
    echo(`[Block] Added "${pat}" to non-interrupting allowlist (${list.length} rules).`, '#34d399');
    if (queue.isBlocked()) {
      queue.block(queue.reason() || 'manual', { bypass: list });
    }
    return;
  }

  if ((sub === 'disallow' || sub === 'remove') && tokens.length >= 2) {
    const rawPat = tokens.slice(1).join(' ').trim();
    const normPat = normalizePattern(rawPat);
    const list = loadBypass().filter((p) => p !== rawPat && p !== normPat);
    setVar('_dm_block_bypass', JSON.stringify(list));
    echo(`[Block] Removed "${rawPat}" from allowlist (${list.length} rules remaining).`, '#f59e0b');
    if (queue.isBlocked()) {
      queue.block(queue.reason() || 'manual', { bypass: list });
    }
    return;
  }

  if (sub === 'reset-allowlist') {
    setVar('_dm_block_bypass', JSON.stringify(DEFAULT_BYPASS));
    echo(`[Block] Restored default non-interrupting allowlist (${DEFAULT_BYPASS.length} rules).`, '#34d399');
    if (queue.isBlocked()) {
      queue.block(queue.reason() || 'manual', { bypass: DEFAULT_BYPASS });
    }
    return;
  }

  if (sub === 'strict') {
    const reason = tokens.slice(1).join(' ').trim() || 'manual (strict)';
    setVar('_dm_auto_blocked', '0');
    queue.block(reason, { bypass: [] });
    echo(`[Block] Strict block active (${reason}) — ALL commands queued. Use /unblock to flush.`, '#fbbf24');
    return;
  }

  const reason = rest || 'manual';
  const bypass = loadBypass();
  setVar('_dm_auto_blocked', '0');
  queue.block(reason, { bypass });
  echo(`[Block] Input blocked (${reason}) with ${bypass.length} non-interrupting allowlist rules. Use /unblock to flush.`, '#fbbf24');
  return;
}

if (cmd === 'unblock') {
  const drop = rest.toLowerCase() === 'drop';
  const count = queue.size();
  setVar('_dm_auto_blocked', '0');
  queue.unblock(!drop);
  if (drop) {
    echo(`[Block] Unblocked and dropped ${count} queued command${count === 1 ? '' : 's'}.`, '#f59e0b');
  } else {
    echo(`[Block] Unblocked${count > 0 ? ` — flushing ${count} queued command${count === 1 ? '' : 's'}` : ''}.`, '#34d399');
  }
  return;
}

if (cmd === 'queue') {
  const sub = rest.toLowerCase() || 'list';
  if (sub === 'clear') {
    const count = queue.size();
    queue.clear();
    echo(`[Queue] Cleared ${count} queued command${count === 1 ? '' : 's'}.`, '#f59e0b');
    return;
  }
  if (sub === 'flush') {
    const count = queue.size();
    setVar('_dm_auto_blocked', '0');
    queue.unblock(true);
    echo(`[Queue] Flushed ${count} queued command${count === 1 ? '' : 's'}.`, '#34d399');
    return;
  }
  const items = queue.list();
  const state = queue.isBlocked() ? `BLOCKED (${queue.reason() || 'manual'})` : 'OPEN';
  echo(`[Queue] State: ${state} · ${items.length} queued`, '#38bdf8');
  items.forEach((c, idx) => {
    echo(`  #${idx + 1}: ${c}`, '#e2e8f0');
  });
}
