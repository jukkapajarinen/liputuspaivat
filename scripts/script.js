/**
 * Suomen liputuspäivät — renders the flag days in feed.ics as a calendar
 * of the current year, and the feed URL with its copy button.
 */

/**
 * @typedef {Object} FlagEvent
 * @property {string} date - Date as YYYYMMDD.
 * @property {string} summary
 * @property {string} description
 * @property {string} category - "virallinen" or "vakiintunut".
 */

/**
 * Parses the events of an .ics feed.
 * @param {string} ics
 * @returns {FlagEvent[]}
 */
function parseICS(ics) {
  const unfolded = ics.replace(/\r?\n[ \t]/g, "");
  const blocks = unfolded.match(/^BEGIN:VEVENT$[\s\S]*?^END:VEVENT$/gm) ?? [];
  return blocks.map(block => {
    const get = name => {
      const value = block.match(new RegExp(`^${name}(?:;[^:\\r\\n]*)?:(.*)$`, "m"))?.[1] ?? "";
      return value.replace(/\\(.)/g, (_, c) => (c.toLowerCase() === "n" ? "\n" : c));
    };
    return {
      date: get("DTSTART").slice(0, 8),
      summary: get("SUMMARY"),
      description: get("DESCRIPTION"),
      category: get("CATEGORIES"),
    };
  });
}

/**
 * Formats a date as YYYYMMDD, as in the feed.
 * @param {Date} date
 * @returns {string}
 */
function toDateStamp(date) {
  const pad = n => String(n).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}`;
}

/**
 * Computes the ISO 8601 week number for a given date.
 * @param {Date} date
 * @returns {number} ISO week number (1–53)
 */
function getWeekNumber(date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
}

/**
 * Alternates the background color per month so months are easy to tell apart.
 * @param {number} month - Zero-based month (0 = January).
 * @returns {string} Tailwind background class.
 */
function monthBgClass(month) {
  return month % 2 === 0 ? "bg-white" : "bg-gray-200";
}

/**
 * Builds a single day cell for the calendar, including flag-day and
 * today highlighting.
 * @param {Date} date
 * @param {number} year - The year the calendar displays.
 * @param {Date} today - Today's date with the time zeroed out.
 * @param {string[]} monthNames - Finnish month-name prefixes, indexed 0–11.
 * @param {Object<string, FlagEvent[]>} flagsByDate - Feed events keyed by YYYYMMDD.
 * @returns {HTMLTableCellElement}
 */
function buildDayCell(date, year, today, monthNames, flagsByDate) {
  const td = document.createElement("td");
  td.className = "border border-gray-300 align-top p-2 transition duration-150 hover:bg-blue-50";

  // Padding days from the previous/next year are left blank.
  if (date.getFullYear() !== year) {
    td.classList.add("bg-gray-100");
    return td;
  }

  let dayText = date.getDate();
  if (dayText === 1) dayText += `.${monthNames[date.getMonth()]}`;
  td.innerHTML = `<div class="day font-semibold text-right">${dayText}</div>`;

  td.classList.add(monthBgClass(date.getMonth()));

  if (date < today) td.classList.add("text-gray-400", "line-through");

  const dayFlags = flagsByDate[toDateStamp(date)];
  if (dayFlags) {
    // Official flag days get a stronger blue, established ones a lighter indigo.
    const isOfficial = dayFlags.some(f => f.category === "virallinen");
    td.classList.remove("bg-white", "bg-gray-200");
    td.classList.add(...(isOfficial
      ? ["bg-blue-200", "border-l-4", "border-blue-700"]
      : ["bg-indigo-100", "border-l-4", "border-indigo-500"]));
    td.classList.add("cursor-help");

    td.title = dayFlags.map(f => `${f.summary} – ${f.description}`).join("\n");
    const names = document.createElement("div");
    names.className = "text-blue-900 font-semibold mt-2 text-xs leading-snug";
    names.textContent = dayFlags.map(f => f.summary).join(", ");
    td.appendChild(names);
  }

  if (date.getTime() === today.getTime()) {
    td.classList.remove(
      "bg-white", "bg-gray-200", "bg-blue-200", "bg-indigo-100",
      "border-l-4", "border-blue-700", "border-indigo-500"
    );
    td.classList.add("bg-green-200", "ring-4", "ring-green-500", "ring-inset", "relative", "z-10");
  }

  return td;
}

/**
 * Builds the full calendar table (header row + one row per week of the year)
 * and appends it to the `#calendar` element.
 * @param {number} year - The year to render.
 * @param {Date} today - Today's date with the time zeroed out.
 * @param {Object<string, FlagEvent[]>} flagsByDate - Feed events keyed by YYYYMMDD.
 * @param {string[]} monthNames - Finnish month-name prefixes, indexed 0–11.
 */
function buildCalendarTable(year, today, flagsByDate, monthNames) {
  const calendar = document.getElementById("calendar");

  const thead = document.createElement("thead");
  thead.className = "bg-gray-100";

  const headRow = document.createElement("tr");
  headRow.className = "h-10";
  ["Viikko", "Ma", "Ti", "Ke", "To", "Pe", "La", "Su"].forEach((day, i) => {
    const th = document.createElement("th");
    th.className = `border border-blue-900 ${i === 0 ? "w-14" : ""} bg-blue-800 text-white font-semibold uppercase tracking-wide text-xs`;
    th.textContent = day;
    headRow.appendChild(th);
  });
  thead.appendChild(headRow);
  calendar.appendChild(thead);

  const tbody = document.createElement("tbody");
  tbody.id = "calendar-body";
  calendar.appendChild(tbody);

  // Start from the Monday on or before Jan 1, so weeks always begin on Monday.
  let date = new Date(year, 0, 1);
  while (date.getDay() !== 1) date.setDate(date.getDate() - 1);

  while (date.getFullYear() <= year) {
    const tr = document.createElement("tr");
    tr.className = "h-24";

    const weekTd = document.createElement("td");
    weekTd.textContent = getWeekNumber(date);
    weekTd.className = "border border-gray-300 text-gray-700 bg-gray-100 font-semibold text-xs";
    tr.appendChild(weekTd);

    for (let i = 0; i < 7; i++) {
      tr.appendChild(buildDayCell(date, year, today, monthNames, flagsByDate));
      date.setDate(date.getDate() + 1);
    }

    tbody.appendChild(tr);
  }
}

/**
 * Fills in the absolute feed URL and wires up the copy button.
 */
function setupFeedUrl() {
  const input = document.getElementById("ics-url");
  const button = document.getElementById("copy-btn");

  input.value = new URL("feed.ics", location.href).href;
  input.addEventListener("click", () => input.select());

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(input.value);
    } catch {
      input.select();
      document.execCommand("copy");
    }
    button.textContent = "Kopioitu ✓";
    setTimeout(() => (button.textContent = "Kopioi"), 2000);
  });
}

/**
 * Entry point.
 */
async function main() {
  setupFeedUrl();

  const monthNames = ["tammi", "helmi", "maalis", "huhti", "touko", "kesä",
                       "heinä", "elo", "syys", "loka", "marras", "joulu"];

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const year = today.getFullYear();

  document.getElementById("year").textContent = year;
  document.title += ` ${year}`;

  let events;
  try {
    const response = await fetch("feed.ics", { cache: "no-cache" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    events = parseICS(await response.text());
  } catch (error) {
    console.error("Failed to load feed.ics", error);
    document.getElementById("calendar-error").hidden = false;
    document.getElementById("calendar").hidden = true;
    return;
  }

  // Keyed by date so that flag days landing on the same date share a cell.
  const flagsByDate = {};
  events.forEach(event => {
    (flagsByDate[event.date] ??= []).push(event);
  });

  buildCalendarTable(year, today, flagsByDate, monthNames);
}

main();
