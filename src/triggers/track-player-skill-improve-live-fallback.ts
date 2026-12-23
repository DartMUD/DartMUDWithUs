if (getVar('_gmcp_improve_active') === '1') return;
const skill = (matches[1] || 'unknown').trim().toLowerCase();
const total = (Number(getVar('imps')) || 0) + 1;
const petTotal = Number(getVar('pet_imps')) || 0;
setVar('imps', String(total));
let counts = {};
try { counts = JSON.parse(getVar('_imp_counts') || '{}'); } catch {}
counts[skill] = (counts[skill] || 0) + 1;
setVar('_imp_counts', JSON.stringify(counts));
playSound('chime');
echo(`[Imp #${total}] ${skill}: ${counts[skill]}`, '#34d399');
const topItems = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([k, v]) => ({ label: k, badge: String(v), tone: 'emerald' }));
ui.panel('dartmud-imps', {
  title: 'Skill Improves',
  icon: 'sparkles',
  dock: 'right',
  blocks: [
    { type: 'stat', label: 'Player Improves', value: String(total), tone: 'emerald' },
    { type: 'stat', label: 'Pet Improves', value: String(petTotal), tone: 'violet' },
    { type: 'buttons', items: [{ label: 'Score', send: 'score', tone: 'sky' }, { label: 'Health', send: 'health', tone: 'emerald' }, { label: 'Reset', send: '#imps reset', tone: 'amber' }] },
    { type: 'list', title: 'Top Skills', items: topItems, emptyText: 'No player improves yet.' },
    { type: 'console', id: 'feed', title: 'Live Improve Feed', maxLines: 80 },
  ],
});
ui.append('dartmud-imps', 'feed', `[#${total}] ${skill} (${counts[skill]})`, '#34d399');
