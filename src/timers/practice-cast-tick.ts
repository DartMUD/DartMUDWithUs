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

const raw = getVar('_dm_chan');
if (!raw) return;

let st: ChanState | null = null;
try { st = JSON.parse(raw) as ChanState; } catch { return; }
if (!st || !st.active || !st.spell) return;

if (getVar('_in_combat') === '1') return;

if (st.pauseOnLowConc && typeof getGmcp === 'function') {
  const vitals = getGmcp('Char.Vitals') as Record<string, unknown> | null;
  const conc = typeof vitals?.concentration === 'string' ? vitals.concentration : '';
  if (conc && /drain|exhaust|daze|collapse|distract|low|poor|weak|muddled/i.test(conc)) {
    return;
  }
}

if (st.sound) {
  playSound('ping');
}
st.casts = (st.casts || 0) + 1;
st.lastCastAt = Date.now();
setVar('_dm_chan', JSON.stringify(st));

const fullCmd = `cast ${st.spell} @ ${st.power}${st.args ? ' ' + st.args : ''}`;
send(fullCmd);
