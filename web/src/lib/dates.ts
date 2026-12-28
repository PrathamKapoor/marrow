/**
 * Holds dated lists to the document they came from, as src/date_order.blood does: calendar order, and
 * no date lost. With reasoning off the model often misorders dates or skips one.
 */

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH_NAMES = [
  "january", "february", "march", "april", "may", "june",
  "july", "august", "september", "october", "november", "december",
];
const NO_DATE = 99_999_999;
const ITEM = /^(?:[-*+] |\d+[.)] )/;
const JOINERS = ["to", "and", "until"];

const monthNumber = (word = "") =>
  word === "sept" ? 9 : Math.max(MONTHS.indexOf(word), MONTH_NAMES.indexOf(word)) + 1;

function numberAt(word: string | undefined, max: number): number {
  const digits = /^(\d{1,4})(?:st|nd|rd|th)?$/.exec(word ?? "")?.[1];
  const n = Number(digits ?? 0);
  return n <= max ? n : 0;
}

/** The year in "5 May 2027", "May 5, 2027" or "5 May to 9 June 2027", where `at` is the first month. */
function yearNear(words: string[], at: number): number {
  let endMonth = 0;
  for (let i = at + 1; i <= at + 4 && i < words.length; i++) {
    const year = numberAt(words[i], 2199);
    // "30 December to 2 January 2028" starts in 2027.
    if (year >= 1900) return endMonth && endMonth < monthNumber(words[at]) ? year - 1 : year;
    const month = monthNumber(words[i]);
    if (month) endMonth = month;
    else if (!JOINERS.includes(words[i]) && !numberAt(words[i], 31)) return 0;
  }
  return 0;
}

/** Every full date in `text` as yyyymmdd, in reading order. */
// shortcut: English month names with a year only, as in the Mac app.
export function datesIn(text: string): number[] {
  const words = text.replace(/[-–]/g, " to ").toLowerCase().match(/[a-z0-9]+/g) ?? [];
  return words.flatMap((word, i) => {
    const month = monthNumber(word);
    if (!month) return [];
    let day = numberAt(words[i - 1], 31);
    // The first of two in "22 and 23 January".
    const earlier = JOINERS.includes(words[i - 2]) ? numberAt(words[i - 3], 31) : 0;
    if (day && earlier && earlier < day) day = earlier;
    day ||= numberAt(words[i + 1], 31);
    const year = yearNear(words, i);
    return year && day ? [year * 10_000 + month * 100 + day] : [];
  });
}

const dateKey = (text: string) => datesIn(text)[0] ?? NO_DATE;
const lead = (text: string) => text.slice(0, Math.max(text.indexOf(": "), 0));

function sortOneList(lines: string[]): string[] {
  const items: { mark: string; body: string }[] = [];
  let loose = false;
  for (const line of lines) {
    const mark = ITEM.exec(line)?.[0];
    if (mark) items.push({ mark, body: line.slice(mark.length) });
    else if (!line) loose = true;
    else items[items.length - 1].body += `\n${line}`;
  }
  const dated = items.filter((i) => dateKey(i.body) !== NO_DATE).length;
  const led = items.filter((i) => dateKey(lead(i.body)) !== NO_DATE).length;
  const sorted =
    led >= 2 || dated * 2 > items.length ? items.toSorted((a, b) => dateKey(a.body) - dateKey(b.body)) : items;
  return sorted.flatMap((item, i) => [...(loose && i ? [""] : []), `${items[i].mark}${item.body}`]);
}

/** Sorts every top-level list with dates. Items with no date go last, and numbers stay in order. */
export function sortDatedLists(text: string): string {
  const lines = text.split("\n");
  const out: string[] = [];
  for (let at = 0; at < lines.length; ) {
    if (!ITEM.test(lines[at])) {
      out.push(lines[at++]);
      continue;
    }
    const from = at;
    while (
      at < lines.length &&
      (ITEM.test(lines[at]) || /^[ \t]/.test(lines[at]) || (!lines[at] && ITEM.test(lines[at + 1] ?? "")))
    ) at++;
    out.push(...sortOneList(lines.slice(from, at)));
  }
  return out.join("\n");
}

/** 105B sometimes leaves the numbers off, which would show the list as one paragraph. */
function withNumbers(draft: string): string {
  const lines = draft.split("\n");
  if (lines.some((l) => ITEM.test(l))) return draft;
  let n = 0;
  return lines
    .map((line) => {
      const opens = /^\d/.test(line) && lead(line).length <= 40 && dateKey(lead(line)) !== NO_DATE;
      return line && (n || opens) ? `${++n}. ${line}` : line;
    })
    .join("\n");
}

/** Where a sentence ends. A list of dates often opens each line with one, as in "stay outside. 29 January 2027: ...". */
const SENTENCE_END = new RegExp(`(?<=\\.) (?=[A-Z]|\\d{1,2} (?:${MONTH_NAMES.map((m) => m[0].toUpperCase() + m.slice(1)).join("|")}) )`);

/** Splits Document AI text, where lines wrap in mid-sentence and tables are HTML. */
const sentences = (document: string) =>
  document
    .replaceAll("</tr>", "\n\n")
    .split("\n\n")
    .flatMap((block) => block.replaceAll("\n", " ").replace(/<[^>]*>/g, " ").split(SENTENCE_END))
    .map((s) => s.trim().replace(/ {2,}/g, " "));

/** `draft` in calendar order, followed by the sentences of `document` whose dates it left out. */
export function checkDates(draft: string, document: string): string {
  const sorted = sortDatedLists(withNumbers(draft));
  if (sorted.split("\n").filter((l) => ITEM.test(l) && dateKey(l) !== NO_DATE).length < 2) return sorted;
  const covered = new Set(datesIn(sorted));
  const missed: { key: number; line: string }[] = [];
  for (const sentence of sentences(document)) {
    for (const key of datesIn(sentence)) {
      if (covered.has(key)) continue;
      covered.add(key);
      missed.push({ key, line: `- ${sentence}` });
    }
  }
  if (!missed.length) return sorted;
  const lines = new Set(missed.toSorted((a, b) => a.key - b.key).map((m) => m.line));
  return `${sorted.trimEnd()}\n\n## Also in the document\n${[...lines].join("\n")}`;
}
