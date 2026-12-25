interface SkillState {
  rank?: string;
  group?: string;
  total: number;
  session: number;
  lastAt?: number;
}
interface CharStoreEntry {
  overall: number;
  session: number;
  petOverall: number;
  petSession: number;
  skills: Record<string, SkillState>;
  pets: Record<string, Record<string, { total: number; session: number }>>;
}

const arg = (matches[1] || '').trim().toLowerCase();
if (arg === 'close') {
  setVar('_dm_hud_closed', '1');
  ui.close('dartmud-hud');
  echo('[HUD] DartMUD HUD closed. Run /hud or #hud to reopen.', '#94a3b8');
  return;
}

setVar('_dm_hud_closed', '0');
let hudDock = (getVar('_dm_hud_dock') || 'float') as UiPanelDock;
if (arg === 'top' || arg === 'right' || arg === 'left' || arg === 'bottom' || arg === 'drawer' || arg === 'float') {
  hudDock = arg;
  setVar('_dm_hud_dock', hudDock);
}

let me: Record<string, unknown> = {};
try { me = JSON.parse(getVar('me') || '{}') as Record<string, unknown>; } catch {}
const charKey = (typeof me.name === 'string' && me.name.trim() ? me.name.trim().toLowerCase() : 'default');

let store: Record<string, CharStoreEntry> = {};
try { store = JSON.parse(getVar('_dm_chars') || '{}') as Record<string, CharStoreEntry>; } catch {}
const ch: CharStoreEntry = store[charKey] || { overall: 0, session: 0, petOverall: 0, petSession: 0, skills: {}, pets: {} };

ui.panel('dartmud-hud', {
  title: 'DartMUD HUD',
  icon: 'i-lucide-layout-panel-top',
  dock: hudDock,
  floatPosition: 'top-left',
  floatWidth: 'full',
  blocks: [
    {
      type: 'row',
      columns: 2,
      gap: 'sm',
      items: [
        { type: 'console', id: 'chat', title: 'Chat', maxLines: 120 },
        {
          type: 'stack',
          bordered: false,
          overlays: [
            {
              position: 'bottom-right',
              block: {
                type: 'buttons',
                items: [
                  { label: 'Reset', send: '#imps reset', tone: 'amber', icon: 'i-lucide-rotate-ccw' },
                ],
              },
            },
          ],
          items: [
            {
              type: 'console',
              id: 'imps',
              title: `Recent Imps (+${ch.session || 0} / ${ch.overall || 0})`,
              maxLines: 100,
            },
          ],
        },
      ],
    },
  ],
});

if (typeof sendGmcp === 'function') {
  sendGmcp('Char.Skills.Get', {});
  sendGmcp('Char.Body.Get', {});
}
echo(`[HUD] DartMUD HUD opened (dock: ${hudDock}). Use /body for the floating paperdoll.`, '#38bdf8');
