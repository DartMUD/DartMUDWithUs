interface ChanState {
  amount: number;
  pauseOnLowConc: boolean;
  sound: boolean;
  active: boolean;
  spell: string;
  power: number;
  args: string;
  casts: number;
  lastCastAt?: number;
}

function loadChan(): ChanState {
  const def: ChanState = { amount: 0, pauseOnLowConc: true, sound: true, active: false, spell: '', power: 10, args: '', casts: 0 };
  try {
    const parsed: unknown = JSON.parse(getVar('_dm_chan') || '{}');
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { ...def, ...(parsed as Partial<ChanState>) };
    }
  } catch {}
  return def;
}

const cmd = (matches[1] || '').trim().toLowerCase();
const rest = (matches[2] || '').trim();
const st = loadChan();

if (cmd === 'chan') {
  const tokens = rest ? rest.split(/\s+/) : [];
  const sub = (tokens[0] || 'info').toLowerCase();

  if (sub === 'info') {
    const vitals = (typeof getGmcp === 'function' ? getGmcp('Char.Vitals') : null) as Record<string, unknown> | null;
    const conc = typeof vitals?.concentration === 'string' ? vitals.concentration : 'unknown';
    echo('=== Channelling & Practice Cast ===', '#38bdf8');
    echo(`  Channelled: ${st.amount}  |  Concentration (GMCP): ${conc}`, '#e2e8f0');
    echo(`  Repeat Cast: ${st.active ? `ACTIVE (${st.spell} @ ${st.power}${st.args ? ' ' + st.args : ''})` : 'idle'} (${st.casts} casts)`, '#e2e8f0');
    echo(`  Pause on low conc: ${st.pauseOnLowConc ? 'ON' : 'OFF'}  |  Sound: ${st.sound ? 'ON' : 'OFF'}`, '#94a3b8');
    return;
  }

  if (sub === 'pause') {
    const mode = (tokens[1] || '').toLowerCase();
    st.pauseOnLowConc = mode ? mode === 'on' : !st.pauseOnLowConc;
    setVar('_dm_chan', JSON.stringify(st));
    echo(`[Chan] Pause on low concentration: ${st.pauseOnLowConc ? 'ON' : 'OFF'}.`, '#34d399');
    return;
  }

  if (sub === 'sound') {
    const mode = (tokens[1] || '').toLowerCase();
    st.sound = mode ? mode === 'on' : !st.sound;
    setVar('_dm_chan', JSON.stringify(st));
    echo(`[Chan] Powercast sound alert: ${st.sound ? 'ON' : 'OFF'}.`, '#34d399');
    return;
  }

  if (sub === 'reset') {
    st.amount = 0;
    st.casts = 0;
    setVar('_dm_chan', JSON.stringify(st));
    echo('[Chan] Reset channelled amount & cast count.', '#f59e0b');
    return;
  }

  const num = Number(sub);
  if (Number.isFinite(num) && num >= 0) {
    st.amount = num;
    setVar('_dm_chan', JSON.stringify(st));
    echo(`[Chan] Recorded channelled power: ${num}.`, '#38bdf8');
    return;
  }

  echo('[Chan] Usage: /chan <num> | /chan info | /chan pause [on|off] | /chan sound [on|off] | /chan reset', '#f59e0b');
  return;
}

// /cast ...
if (cmd === 'cast') {
  const lower = rest.toLowerCase();
  if (!rest || lower === 'stop' || lower === 'off') {
    st.active = false;
    setVar('_dm_chan', JSON.stringify(st));
    echo('[Cast] Repeat-practice casting stopped.', '#94a3b8');
    return;
  }

  const pwrMatch = rest.match(/^power\s+(\d+)$/i);
  if (pwrMatch) {
    st.power = Number(pwrMatch[1]);
    setVar('_dm_chan', JSON.stringify(st));
    echo(`[Cast] Repeat-cast power updated to @ ${st.power}.`, '#38bdf8');
    return;
  }

  // /cast ! <spell> [@ <power> [args]]
  const repMatch = rest.match(/^!\s*([^@]+?)(?:\s*@\s*(\d+)(?:\s+(.*))?)?$/);
  if (repMatch) {
    st.spell = repMatch[1].trim();
    if (repMatch[2]) st.power = Number(repMatch[2]);
    st.args = (repMatch[3] || '').trim();
    st.active = true;
    setVar('_dm_chan', JSON.stringify(st));
    setVar('last_spell', `${st.spell} @ ${st.power}${st.args ? ' ' + st.args : ''}`);
    const fullCmd = `cast ${st.spell} @ ${st.power}${st.args ? ' ' + st.args : ''}`;
    echo(`[Cast] Started repeat-practice: "${fullCmd}" (use /cast stop to halt).`, '#34d399');
    st.casts += 1;
    st.lastCastAt = Date.now();
    setVar('_dm_chan', JSON.stringify(st));
    send(fullCmd);
    return;
  }

  echo('[Cast] Usage: /cast ! <spell> [@ <power> [args]]  |  /cast power <num>  |  /cast stop', '#f59e0b');
}
