if (getVar('_dm_who_auto') !== '1') return;
if (getVar('_in_combat') === '1') return;
send('who');
