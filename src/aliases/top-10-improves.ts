let counts = {};
try { counts = JSON.parse(getVar('_imp_counts') || '{}'); } catch {}
const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10);
if (!entries.length) {
  echo('[Imps] No player skill improvements recorded yet.', '#94a3b8');
} else {
  echo('[Imps] Top 10 Skills:', '#34d399');
  entries.forEach(([k, v], i) => echo(`  ${i + 1}. ${k}: ${v}`, '#e2e8f0'));
}
