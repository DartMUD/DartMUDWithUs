const last = (getVar('_last_cast') || '').trim();
if (!last) {
  echo('[Cast] No previous spell saved — use #cast <spell> first.', '#94a3b8');
  return;
}
send(`cast ${last}`);
