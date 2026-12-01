import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const YEARS_AHEAD = 1;
const OUTPUT_PATH = fileURLToPath(new URL('../feed.ics', import.meta.url));
const CALENDAR_NAME = 'Suomen liputuspäivät';
const CALENDAR_TIMEZONE = 'Europe/Helsinki';
const CATEGORY_LABELS = { virallinen: 'Virallinen liputuspäivä', vakiintunut: 'Vakiintunut liputuspäivä' };

/**
 * Finds the n-th Sunday of a given month.
 * @param {number} year
 * @param {number} month - Zero-based month (0 = January).
 * @param {number} n - Which Sunday to return (1 = first, 2 = second, ...).
 * @returns {Date}
 */
function nthSundayOfMonth(year, month, n) {
  const d = new Date(year, month, 1);
  let count = 0;
  while (true) {
    if (d.getDay() === 0) count++;
    if (count === n) return new Date(d);
    d.setDate(d.getDate() + 1);
  }
}

/**
 * Finds the last Saturday of a given month.
 * @param {number} year
 * @param {number} month - Zero-based month (0 = January).
 * @returns {Date}
 */
function lastSaturdayOfMonth(year, month) {
  const d = new Date(year, month + 1, 0);
  while (d.getDay() !== 6) d.setDate(d.getDate() - 1);
  return new Date(d);
}

/**
 * Finds Midsummer Day: the first Saturday between June 20 and 26.
 * @param {number} year
 * @returns {Date}
 */
function midsummerSaturday(year) {
  for (let day = 20; day <= 26; day++) {
    const date = new Date(year, 5, day);
    if (date.getDay() === 6) return date;
  }
}

/**
 * The flag days written to the feed. The web page renders its calendar
 * from the feed, so this is the only place they are defined.
 * @typedef {Object} FlagDay
 * @property {"virallinen"|"vakiintunut"} category - Official vs. established flag day.
 * @property {string} name
 * @property {string} rule - Human-readable description of the date rule, written to the event description.
 * @property {(year: number) => Date} date - Resolves this flag day's date for a given year.
 * @type {FlagDay[]}
 */
const FLAG_DAYS = [
  // Official flag days
  { category: "virallinen", name: "Kalevalan päivä", rule: "28.2.", date: y => new Date(y, 1, 28) },
  { category: "virallinen", name: "Vappu", rule: "1.5.", date: y => new Date(y, 4, 1) },
  { category: "virallinen", name: "Puolustusvoimain lippujuhlan päivä", rule: "4.6.", date: y => new Date(y, 5, 4) },
  { category: "virallinen", name: "Juhannuspäivä – Suomen lipun päivä", rule: "Kesäkuun 20.–26. lauantai", date: midsummerSaturday },
  { category: "virallinen", name: "Isänpäivä", rule: "Marraskuun toinen sunnuntai", date: y => nthSundayOfMonth(y, 10, 2) },
  { category: "virallinen", name: "Äitienpäivä", rule: "Toukokuun toinen sunnuntai", date: y => nthSundayOfMonth(y, 4, 2) },
  { category: "virallinen", name: "Itsenäisyyspäivä", rule: "6.12.", date: y => new Date(y, 11, 6) },

  // Established flag days
  { category: "vakiintunut", name: "J. L. Runebergin päivä", rule: "5.2.", date: y => new Date(y, 1, 5) },
  { category: "vakiintunut", name: "Minna Canthin päivä", rule: "19.3.", date: y => new Date(y, 2, 19) },
  { category: "vakiintunut", name: "Mikael Agricolan päivä", rule: "9.4.", date: y => new Date(y, 3, 9) },
  { category: "vakiintunut", name: "Kansallinen veteraanipäivä", rule: "27.4.", date: y => new Date(y, 3, 27) },
  { category: "vakiintunut", name: "Eurooppa-päivä", rule: "9.5.", date: y => new Date(y, 4, 9) },
  { category: "vakiintunut", name: "J. V. Snellmanin päivä", rule: "12.5.", date: y => new Date(y, 4, 12) },
  { category: "vakiintunut", name: "Kaatuneitten muistopäivä", rule: "Toukokuun kolmas sunnuntai", date: y => nthSundayOfMonth(y, 4, 3) },
  { category: "vakiintunut", name: "Eino Leinon päivä", rule: "6.7.", date: y => new Date(y, 6, 6) },
  { category: "vakiintunut", name: "Suomen luonnon päivä", rule: "Elokuun viimeinen lauantai", date: y => lastSaturdayOfMonth(y, 7) },
  { category: "vakiintunut", name: "Miina Sillanpään päivä", rule: "1.10.", date: y => new Date(y, 9, 1) },
  { category: "vakiintunut", name: "Aleksis Kiven päivä", rule: "10.10.", date: y => new Date(y, 9, 10) },
  { category: "vakiintunut", name: "YK:n päivä", rule: "24.10.", date: y => new Date(y, 9, 24) },
  { category: "vakiintunut", name: "Ruotsalaisuuden päivä", rule: "6.11.", date: y => new Date(y, 10, 6) },
  { category: "vakiintunut", name: "Lapsen oikeuksien päivä", rule: "20.11.", date: y => new Date(y, 10, 20) },
  { category: "vakiintunut", name: "Jean Sibeliuksen päivä", rule: "8.12.", date: y => new Date(y, 11, 8) },
];

const pad = (n) => String(n).padStart(2, '0');

function toDateStamp(date) {
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}

function currentYearAndMonth() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: CALENDAR_TIMEZONE,
    year: 'numeric',
    month: 'numeric',
  }).formatToParts(new Date());
  const get = (type) => Number(parts.find((part) => part.type === type).value);
  return { year: get('year'), month: get('month') };
}

function slugify(text) {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function escapeIcsText(text) {
  return text.replace(/\\/g, '\\\\').replace(/,/g, '\\,').replace(/;/g, '\\;').replace(/\n/g, '\\n');
}

function foldLine(line) {
  const bytes = Buffer.from(line, 'utf8');
  if (bytes.length <= 75) {
    return line;
  }

  const folded = [];
  let start = 0;
  let limit = 75;
  while (start < bytes.length) {
    let end = Math.min(start + limit, bytes.length);
    // Avoid splitting a multi-byte UTF-8 character in half.
    while (end < bytes.length && (bytes[end] & 0xc0) === 0x80) {
      end -= 1;
    }
    folded.push(bytes.subarray(start, end).toString('utf8'));
    start = end;
    limit = 74; // continuation lines lose one octet to the leading space
  }
  return folded.join('\r\n ');
}

function toEvent({ flag, date }, dtstamp) {
  // All-day events end (exclusively) on the following day.
  const end = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

  return [
    'BEGIN:VEVENT',
    `UID:${slugify(flag.name)}-${date.getFullYear()}@liputuspaivat`,
    `SUMMARY:${escapeIcsText(`🇫🇮 ${flag.name}`)}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART;VALUE=DATE:${toDateStamp(date)}`,
    `DTEND;VALUE=DATE:${toDateStamp(end)}`,
    `DESCRIPTION:${escapeIcsText(`${CATEGORY_LABELS[flag.category]} (${flag.rule})`)}`,
    `CATEGORIES:${flag.category}`,
    'TRANSP:TRANSPARENT',
    'END:VEVENT',
  ];
}

function main() {
  const { year, month } = currentYearAndMonth();

  // Month precision on purpose: avoids a commit on every manual run, while still
  // committing monthly so that GitHub doesn't disable the scheduled workflow
  // after 60 days of repository inactivity.
  const dtstamp = `${year}${pad(month)}01T000000Z`;

  const events = [];
  for (let y = year; y <= year + YEARS_AHEAD; y += 1) {
    events.push(...FLAG_DAYS.map((flag) => ({ flag, date: flag.date(y) })));
  }
  events.sort((a, b) => a.date - b.date);

  const calendarLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'CALSCALE:GREGORIAN',
    'PRODID:-//Jukka Pajarinen//Suomen liputuspäivät//FI',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${CALENDAR_NAME}`,
    `X-WR-TIMEZONE:${CALENDAR_TIMEZONE}`,
    'X-PUBLISHED-TTL:P1D',
    ...events.flatMap((event) => toEvent(event, dtstamp)),
    'END:VCALENDAR',
  ];

  writeFileSync(OUTPUT_PATH, calendarLines.map(foldLine).join('\r\n') + '\r\n');
  console.log(`Wrote ${events.length} events (${year}–${year + YEARS_AHEAD}) to ${OUTPUT_PATH}`);
}

main();
