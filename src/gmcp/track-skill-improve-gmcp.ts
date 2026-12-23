interface CharImproveData {
  skill?: string;
  who?: string;
  is_pet?: number | boolean;
}
type SkillCounts = Record<string, number>;
type PetSkillCounts = Record<string, SkillCounts>;

const d = (gmcp?.data && typeof gmcp.data === 'object' ? gmcp.data : null) as CharImproveData | null;
if (!d) return;
setVar('_gmcp_improve_active', '1');
const skill: string = String(d.skill || 'unknown').trim().toLowerCase();
const isPet: boolean = Number(d.is_pet) === 1 || d.is_pet === true;
let counts: SkillCounts = {};
try { counts = JSON.parse(getVar('_imp_counts') || '{}') as SkillCounts; } catch {}
let petCounts: PetSkillCounts = {};
try { petCounts = JSON.parse(getVar('_imp_pet_counts') || '{}') as PetSkillCounts; } catch {}
let total: number = Number(getVar('imps')) || 0;
let petTotal: number = Number(getVar('pet_imps')) || 0;
let feedLine = '';
let feedColor = '#34d399';
if (isPet) {
  const pet: string = String(d.who || 'Pet').trim();
  petTotal += 1;
  setVar('pet_imps', String(petTotal));
  if (!petCounts[pet] || typeof petCounts[pet] !== 'object') petCounts[pet] = {};
  petCounts[pet][skill] = (petCounts[pet][skill] || 0) + 1;
  setVar('_imp_pet_counts', JSON.stringify(petCounts));
  playSound('ping');
  feedLine = `[Pet #${petTotal}] ${pet} — ${skill} (${petCounts[pet][skill]})`;
  feedColor = '#c084fc';
  echo(`[Pet Imp #${petTotal}] ${pet} — ${skill}: ${petCounts[pet][skill]}`, '#c084fc');
} else {
  total += 1;
  setVar('imps', String(total));
  counts[skill] = (counts[skill] || 0) + 1;
  setVar('_imp_counts', JSON.stringify(counts));
  playSound('chime');
  feedLine = `[#${total}] ${skill} (${counts[skill]})`;
  echo(`[Imp #${total}] ${skill}: ${counts[skill]}`, '#34d399');
}
const topItems = Object.entries(counts)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 10)
  .map(([k, v]) => ({ label: k, badge: String(v), tone: 'emerald' as const }));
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
ui.append('dartmud-imps', 'feed', feedLine, feedColor);
