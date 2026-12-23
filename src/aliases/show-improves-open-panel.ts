const total = Number(getVar('imps')) || 0;
let counts = {};
try { counts = JSON.parse(getVar('_imp_counts') || '{}'); } catch {}
const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
const petTotal = Number(getVar('pet_imps')) || 0;
let petCounts = {};
try { petCounts = JSON.parse(getVar('_imp_pet_counts') || '{}'); } catch {}
const petNames = Object.keys(petCounts).sort();
ui.panel('dartmud-imps', {
  title: 'Skill Improves',
  icon: 'sparkles',
  dock: 'right',
  blocks: [
    { type: 'stat', label: 'Player Improves', value: String(total), tone: 'emerald' },
    { type: 'stat', label: 'Pet Improves', value: String(petTotal), tone: 'violet' },
    { type: 'buttons', items: [{ label: 'Score', send: 'score', tone: 'sky' }, { label: 'Health', send: 'health', tone: 'emerald' }, { label: 'Reset', send: '#imps reset', tone: 'amber' }] },
    { type: 'list', title: 'Top Skills', items: entries.slice(0, 10).map(([k, v]) => ({ label: k, badge: String(v), tone: 'emerald' })), emptyText: 'No player improves yet.' },
    { type: 'console', id: 'feed', title: 'Live Improve Feed', maxLines: 80 },
  ],
});
if (!entries.length && !petNames.length) {
  echo('[Imps] No skill improvements recorded yet. (Skill Improves panel opened)', '#94a3b8');
} else {
  if (entries.length) {
    echo(`[Imps] Player Total: ${total}`, '#34d399');
    for (const [k, v] of entries) echo(`  - ${k}: ${v}`, '#e2e8f0');
  }
  if (petNames.length) {
    echo(`[Imps] Pet Total: ${petTotal}`, '#c084fc');
    for (const pet of petNames) {
      const skills = Object.entries(petCounts[pet] || {}).sort((a, b) => b[1] - a[1]);
      for (const [k, v] of skills) echo(`  - ${pet}: ${k} (${v})`, '#e9d5ff');
    }
  }
}
