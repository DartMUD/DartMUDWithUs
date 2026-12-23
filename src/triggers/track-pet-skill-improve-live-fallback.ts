if (getVar('_gmcp_improve_active') === '1') return;
const pet = (matches[1] || 'Pet').trim();
const skill = (matches[2] || 'unknown').trim().toLowerCase();
const total = Number(getVar('imps')) || 0;
const petTotal = (Number(getVar('pet_imps')) || 0) + 1;
setVar('pet_imps', String(petTotal));
let counts = {};
try { counts = JSON.parse(getVar('_imp_counts') || '{}'); } catch {}
let petCounts = {};
try { petCounts = JSON.parse(getVar('_imp_pet_counts') || '{}'); } catch {}
if (!petCounts[pet] || typeof petCounts[pet] !== 'object') petCounts[pet] = {};
petCounts[pet][skill] = (petCounts[pet][skill] || 0) + 1;
setVar('_imp_pet_counts', JSON.stringify(petCounts));
playSound('ping');
echo(`[Pet Imp #${petTotal}] ${pet} — ${skill}: ${petCounts[pet][skill]}`, '#c084fc');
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
ui.append('dartmud-imps', 'feed', `[Pet #${petTotal}] ${pet} — ${skill} (${petCounts[pet][skill]})`, '#c084fc');
