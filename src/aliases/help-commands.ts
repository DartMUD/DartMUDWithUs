const topic = (matches[1] || '').trim().toLowerCase();

if (topic === 'cast' || topic === 'chan') {
  echo('=== DartMUD With Us — Casting & Channelling ===', '#38bdf8');
  echo('  #cast <spell>                     Cast & remember spell (#rc repeats)', '#e2e8f0');
  echo('  /cast ! <spell> [@ <pwr> [args]]  Start repeat-practice casting', '#e2e8f0');
  echo('  /cast power <num>                 Change repeat-cast power level', '#e2e8f0');
  echo('  /cast stop                        Stop repeat-practice casting', '#e2e8f0');
  echo('  /chan <num|info|pause|sound>      Manage channelling stats & pause-on-low-conc', '#e2e8f0');
  return;
}

echo('=== DartMUD With Us (v1.5.0 · 100% GMCP) ===', '#38bdf8');
echo('  /hud [float|top|right|left|bottom|drawer|close]  Toggle 2-col top HUD', '#e2e8f0');
echo('  /body [float|top|...|close|bear|auto]            Toggle Char.Body paperdoll', '#e2e8f0');
echo('  /skills [refresh|filter]                         List or refresh GMCP skills', '#e2e8f0');
echo('  /info <skill>   |  /levels                       Imps to next rank / rank table', '#e2e8f0');
echo('  /update [pet] <skill> <count>                    Manually set skill imp total', '#e2e8f0');
echo('  /imps [top|reset|reset all|close]                Skill Improves panel & counters', '#e2e8f0');
echo('  /announce [on|brief|verbose|off]                 Improve echo verbosity', '#e2e8f0');
echo('  /chan <...>     |  /cast ! <spell> [@ <pwr>]     Casting & channelling (/help cast)', '#e2e8f0');
echo('  /date [now] [+/-<n><h|d|m|y>] [common|thorpian|adachian]  IC calendar math', '#e2e8f0');
echo('  /who [on|off|now]                                Auto-check who every 5 min', '#e2e8f0');
echo('  /block [reason|strict|allowlist|allow|disallow]  Interrupt-safe command queue', '#e2e8f0');
echo('  /unblock [drop] |  /queue [list|clear|flush]     Flush, drop, or inspect queue', '#e2e8f0');
echo('  #<n> <cmd>      |  #W<sec> <cmd>                 Repeat N times / delay command', '#e2e8f0');
echo('  #sc  |  #eq     |  #cast <spell>  |  #rc         Quick score/eq/cast/repeat', '#e2e8f0');
