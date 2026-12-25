const HOUR = 600;
const DAY = 14400;

interface ReckoningDef {
  name: string;
  monthLen: number;
  yearLen: number;
  dateOffset: number;
  yearOffset: number;
  months: string[];
  weekdays: string[];
  holidays: Record<string, string>;
}

const RECKONINGS: Record<string, ReckoningDef> = {
  common: {
    name: 'Common',
    monthLen: 216000,
    yearLen: 2592000,
    dateOffset: 0,
    yearOffset: 0,
    months: ['Frostflower', 'Icemoon', 'Wolfmoon', 'Wintersebb', 'Saprise', 'Petalspread', 'Greentide', 'Midsummer', 'Berrymoon', 'Cornripe', 'Harvestmoon', 'Winnowing'],
    weekdays: ['Martin', 'Mahasa', "Tannorat'h", 'Anastasia', 'Sulamar', 'Dannika'],
    holidays: {
      '1 frostflower': "New Year's Day",
      '8 icemoon': 'Festival of Lights',
      '1 wintersebb': 'Festival of Quickening',
      '14 wintersebb': 'Sun Day',
      '8 saprise': 'Spring Equinox',
      '1 greentide': 'Festival of Flowers',
      '8 midsummer': 'Summer Solstice',
      '1 cornripe': 'Harvest Festival',
      '4 cornripe': 'The Hand of Sulamar',
      '8 harvestmoon': 'Festival of Trees',
    },
  },
  thorpian: {
    name: 'Thorpian',
    monthLen: 345600,
    yearLen: 2764800,
    dateOffset: 0,
    yearOffset: 1100,
    months: ['Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Indigo', 'Violet', 'Octarine'],
    weekdays: ['Flic', 'Ic', 'Mla', 'Orl', 'Dri', 'Sic', 'Lor', 'Cim'],
    holidays: {
      '1 red': "New Year's Day",
      '7 orange': 'The Hand of Sulamar',
      '11 indigo': 'Sun Day',
    },
  },
  adachian: {
    name: 'Adachian',
    monthLen: 216000,
    yearLen: 2592000,
    dateOffset: -864000,
    yearOffset: 1832,
    months: ['Yayoi', 'Uzuki', 'Satsuki', 'Minazuki', 'Fumizuki', 'Hazuki', 'Nagatsuki', 'Kannazuki', 'Shimotsuki', 'Shiwasu', 'Mutsuki', 'Kisaragi'],
    weekdays: ['Homura', 'Mizu', 'Moku', 'Kane', 'Seki', 'Kuu'],
    holidays: {
      '1 yayoi': 'Ganjitsu (New Year)',
      '7 hazuki': 'Obon',
      '4 shimotsuki': "Emperor's Birthday",
    },
  },
};

function formatIcDate(epochSec: number, def: ReckoningDef): string {
  const adjusted = epochSec + def.dateOffset;
  const year = Math.floor(adjusted / def.yearLen) + def.yearOffset;
  const secInYear = ((adjusted % def.yearLen) + def.yearLen) % def.yearLen;
  const monthIdx = Math.floor(secInYear / def.monthLen);
  const secInMonth = secInYear % def.monthLen;
  const dayOfMonth = Math.floor(secInMonth / DAY) + 1;
  const secInDay = secInMonth % DAY;
  const icHour = Math.floor(secInDay / HOUR);
  const icMin = Math.floor((secInDay % HOUR) / 10);
  const totalDays = Math.floor(adjusted / DAY);
  const wdIdx = ((totalDays % def.weekdays.length) + def.weekdays.length) % def.weekdays.length;
  const monthName = def.months[monthIdx] || `M${monthIdx + 1}`;
  const weekday = def.weekdays[wdIdx] || '';
  const hh = String(icHour).padStart(2, '0');
  const mm = String(icMin).padStart(2, '0');
  const hol = def.holidays[`${dayOfMonth} ${monthName.toLowerCase()}`];
  return `${weekday}, ${dayOfMonth} ${monthName} ${year} (${hh}:${mm})${hol ? ` ★ ${hol}` : ''}`;
}

const rawArgs = (matches[1] || '').trim().toLowerCase();
const tokens = rawArgs ? rawArgs.split(/\s+/) : [];

let reckoningKey = 'common';
let offsetSec = 0;

for (const tok of tokens) {
  if (tok === 'now') continue;
  if (RECKONINGS[tok]) {
    reckoningKey = tok;
    continue;
  }
  const m = tok.match(/^([+-]?\d+)(rh|rd|h|d|m|y)$/);
  if (m) {
    const val = Number(m[1]);
    const unit = m[2];
    const def = RECKONINGS[reckoningKey];
    if (unit === 'h') offsetSec += val * HOUR;
    else if (unit === 'd') offsetSec += val * DAY;
    else if (unit === 'm') offsetSec += val * def.monthLen;
    else if (unit === 'y') offsetSec += val * def.yearLen;
    else if (unit === 'rh') offsetSec += val * 3600;
    else if (unit === 'rd') offsetSec += val * 86400;
  } else {
    echo(`[Date] Ignored token "${tok}". Usage: /date [now] [+/-<n><h|d|m|y|rh|rd>] [common|thorpian|adachian]`, '#f59e0b');
  }
}

const targetSec = Math.floor(Date.now() / 1000) + offsetSec;
const def = RECKONINGS[reckoningKey];
const icStr = formatIcDate(targetSec, def);
const realStr = new Date(targetSec * 1000).toLocaleString();
const offsetTag = offsetSec !== 0 ? ` [offset ${offsetSec > 0 ? '+' : ''}${Math.round(offsetSec / 60)}m real]` : '';

echo(`[Date · ${def.name}] ${icStr}${offsetTag}`, '#38bdf8');
echo(`  Real time: ${realStr}`, '#94a3b8');
