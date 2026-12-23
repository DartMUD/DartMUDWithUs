setVar('imps', '0');
setVar('pet_imps', '0');
setVar('_imp_counts', '{}');
setVar('_imp_pet_counts', '{}');
ui.panel('dartmud-imps', {
  title: 'Skill Improves',
  icon: 'sparkles',
  dock: 'right',
  blocks: [
    { type: 'stat', label: 'Player Improves', value: '0', tone: 'emerald' },
    { type: 'stat', label: 'Pet Improves', value: '0', tone: 'violet' },
    { type: 'buttons', items: [{ label: 'Score', send: 'score', tone: 'sky' }, { label: 'Health', send: 'health', tone: 'emerald' }, { label: 'Reset', send: '#imps reset', tone: 'amber' }] },
    { type: 'list', title: 'Top Skills', items: [], emptyText: 'No player improves yet.' },
    { type: 'console', id: 'feed', title: 'Live Improve Feed', maxLines: 80 },
  ],
});
echo('[Imps] Player & pet improvement counters cleared.', '#f59e0b');
