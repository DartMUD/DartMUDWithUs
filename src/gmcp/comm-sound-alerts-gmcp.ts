interface CommTextData {
  channel?: string;
  subtype?: string;
  talker?: string;
  text?: string;
  msg?: string;
}

const d = (gmcp?.data && typeof gmcp.data === 'object' ? gmcp.data : null) as CommTextData | null;
if (!d) return;

const ch: string = String(d.channel || '').trim().toLowerCase();
const sub: string = String(d.subtype || '').trim().toLowerCase();
const rawTalker: string = String(d.talker || '').trim();
const talker: string = rawTalker.toLowerCase();
const rawText: string = String(d.text || d.msg || '');
const cleanText: string = rawText.replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '').trim();

let me: Record<string, unknown> = {};
try {
  const parsed: unknown = JSON.parse(getVar('me') || '{}');
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) me = parsed as Record<string, unknown>;
} catch { me = {}; }
let myName: string = typeof me.name === 'string' ? me.name.trim().toLowerCase() : '';
if (!myName && typeof getGmcp === 'function') {
  const base = getGmcp('Char.Base') as Record<string, unknown> | null;
  if (base && typeof base === 'object') {
    Object.assign(me, base);
    setVar('me', JSON.stringify(me));
    if (typeof base.name === 'string') myName = base.name.trim().toLowerCase();
  }
}
if (!myName && typeof sendGmcp === 'function') {
  const lastReq: number = Number(getVar('_gmcp_refresh_at')) || 0;
  const now: number = Date.now();
  if (now - lastReq > 30000) {
    setVar('_gmcp_refresh_at', String(now));
    sendGmcp('Core.Refresh');
    sendGmcp('Char.Base');
  }
}

const isOutgoing: boolean =
  sub === 'outgoing' ||
  talker === 'you' ||
  Boolean(myName && talker === myName) ||
  /^you\s+(?:tell|reply|send|whisper|ask)\b/i.test(cleanText);

// Route timestamped message into the DartMUD HUD chat console (unless HUD was explicitly closed)
if (cleanText && getVar('_dm_hud_closed') !== '1') {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const chTag = ch || 'comm';
  const lineText = rawTalker && !cleanText.toLowerCase().startsWith(rawTalker.toLowerCase())
    ? `${hh}:${mm} ${chTag} ${rawTalker}: ${cleanText}`
    : `${hh}:${mm} ${chTag} ${cleanText}`;

  const colorMap: Record<string, string> = {
    tell: isOutgoing ? '#f9a8d4' : '#f472b6',
    magic: '#c084fc',
    ooc: '#38bdf8',
    say: isOutgoing ? '#fef08a' : '#fde047',
    amulet: '#34d399',
    shout: '#fb923c',
  };
  const lineColor = colorMap[ch] || (isOutgoing ? '#94a3b8' : '#e2e8f0');
  ui.append('dartmud-hud', 'chat', lineText, lineColor);
}

if (isOutgoing) return;
if (ch === 'tell' || ch === 'magic' || (ch === 'amulet' && sub === 'ping')) {
  playSound('ping');
}
