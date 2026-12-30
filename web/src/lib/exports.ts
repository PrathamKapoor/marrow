/** What an approved draft can become besides a Markdown file: calendar dates, a table, data, or
    an email someone can send. Everything here is plain text built from the draft alone, and a
    date the document never named never becomes a calendar promise. */

import { stated } from "./dates.ts";
import { draftFileName, proseLines } from "./text.ts";

const parts = (key: number): [number, number, number] => [Math.floor(key / 10_000), Math.floor((key % 10_000) / 100), key % 100];

const pad = (n: number) => `${n}`.padStart(2, "0");

const icsDay = (key: number): string => {
  const [y, m, d] = parts(key);
  return `${y}${pad(m)}${pad(d)}`;
};

const nextDay = (key: number): number => {
  let [y, m, d] = parts(key);
  d += 1;
  const last = [31, (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
  if (d > last) {
    d = 1;
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return y * 10_000 + m * 100 + d;
};

const icsEscape = (text: string) =>
  text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** RFC 5545 folds long lines at 75 octets, continuing with a space. */
function fold(line: string): string[] {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return [line];
  const out: string[] = [];
  let at = 0;
  let take = 75;
  while (at < bytes.length) {
    let end = at + take;
    while (end < bytes.length && (bytes[end] & 0xc0) === 0x80) end -= 1; // never split a character
    out.push(`${out.length ? " " : ""}${new TextDecoder().decode(bytes.slice(at, end))}`);
    at = end;
    take = 74;
  }
  return out;
}

/** One all-day event per dated action, with no reminders. Quotations from the document and dates
    marked as guesses are left out: a calendar entry is a promise, and Marrow doesn't make those
    from uncertain readings. Answers "" when nothing in the draft is a dated action. */
export function icsFor(title: string, body: string, stamp = new Date()): string {
  const when = stamp.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const lines: string[] = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Marrow//Draft//EN", "CALSCALE:GREGORIAN"];
  let made = 0;
  for (const line of proseLines(body)) {
    if (line.kind !== "item") continue;
    const day = stated(line.text).find((s) => s.form === "clear");
    if (!day) continue;
    made += 1;
    lines.push(
      "BEGIN:VEVENT",
      `UID:${day.key}-${made}@marrow.local`,
      `DTSTAMP:${when}`,
      `DTSTART;VALUE=DATE:${icsDay(day.key)}`,
      `DTEND;VALUE=DATE:${icsDay(nextDay(day.key))}`,
      `SUMMARY:${icsEscape(line.text)}`,
      "END:VEVENT",
    );
  }
  if (!made) return "";
  lines.push("END:VCALENDAR");
  return lines.flatMap(fold).join("\r\n") + "\r\n";
}

const csvCell = (text: string): string => (/[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text);

/** The draft's dated actions as a table: date, what. */
export function csvFor(body: string): string {
  const rows: string[] = ["date,what"];
  for (const line of proseLines(body)) {
    if (line.kind !== "item") continue;
    const day = stated(line.text).find((s) => s.form === "clear");
    if (!day) continue;
    const [y, m, d] = parts(day.key);
    rows.push(`${csvCell(`${y}-${pad(m)}-${pad(d)}`)},${csvCell(line.text)}`);
  }
  return rows.length > 1 ? `${rows.join("\n")}\n` : "";
}

/** The whole draft as data: the dated actions and the document's own words, kept apart. */
export function jsonFor(title: string, body: string): string {
  const actions: { date?: string; what: string }[] = [];
  const notes: string[] = [];
  for (const line of proseLines(body)) {
    if (line.kind === "item") {
      const day = stated(line.text).find((s) => s.form === "clear");
      if (day) {
        const [y, m, d] = parts(day.key);
        actions.push({ date: `${y}-${pad(m)}-${pad(d)}`, what: line.text });
      } else {
        actions.push({ what: line.text });
      }
    } else if (line.kind === "body" && line.text) notes.push(line.text);
  }
  return `${JSON.stringify({ title, actions, notes }, null, 2)}\n`;
}

/** A mailto: link with the draft as plain text, cut on a word and short enough for a mail
    program to accept once it is percent-encoded. */
export function mailtoFor(title: string, body: string): string {
  const text = [title.trim(), ...proseLines(body).map((l) => l.text)]
    .join("\n")
    .replace(/\n{3,}/g, "\n\n");
  let cut = text.slice(0, 600).replace(/\s+\S*$/, "");
  while (encodeURIComponent(cut).length > 1_800 && cut) cut = cut.slice(0, Math.max(0, cut.length - 60)).replace(/\s+\S*$/, "");
  return `mailto:?subject=${encodeURIComponent(title.trim())}&body=${encodeURIComponent(cut)}`;
}

/** The file name each export gets, the same one the Markdown download uses, without its .md. */
export const exportName = (title: string, extension: string): string => `${draftFileName(title).replace(/\.md$/, "")}.${extension}`;
