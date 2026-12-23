interface CharState extends Record<string, unknown> {
  name?: string;
}
const d = (gmcp?.data && typeof gmcp.data === 'object' ? gmcp.data : null) as CharState | null;
if (!d) return;
let me: CharState = {};
try {
  const parsed: unknown = JSON.parse(getVar('me') || '{}');
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) me = parsed as CharState;
} catch { me = {}; }
Object.assign(me, d);
setVar('me', JSON.stringify(me));
