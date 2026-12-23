const spell = (matches[1] || '').trim();
if (!spell) return;
setVar('_last_cast', spell);
send(`cast ${spell}`);
