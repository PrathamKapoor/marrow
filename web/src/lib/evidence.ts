/** What the source document actually supports about a draft, stated honestly. A segment is a
    paragraph of the extracted text, counted from zero; nothing here invents page numbers, page
    ranges or confidence scores, because the extract carries none. An action whose words appear in
    the source is "supported"; anything else is "unverified" and stays visibly so. */

import { stated } from "./dates.ts";
import { proseLines } from "./text.ts";

export type Segment = { index: number; text: string };

/** The extracted text as paragraph segments, in reading order, without Markdown marks. */
export function sourceSegments(extract: string): Segment[] {
  return extract
    .replaceAll("</tr>", "\n\n")
    .split("\n\n")
    .map((block) => block.replaceAll("\n", " ").replace(/<[^>]*>/g, " ").replace(/ {2,}/g, " ").trim())
    .filter((text) => text.length > 0)
    .map((text, index) => ({ index, text }));
}

export type EvidenceStatus = "supported" | "unverified";

export type ActionEvidence = {
  what: string;
  status: EvidenceStatus;
  /** Source segments whose words support this action, best first. */
  segments: Segment[];
  /** The dates the action names, as yyyymmdd, certain ones only. */
  dates: number[];
  /** Money amounts the action names, as written (never normalized). */
  amounts: string[];
  /** Which of the action's amounts appear verbatim in the extract. An amount the source
      doesn't contain is exactly the kind of invented detail this exists to catch. */
  amountsVerified: boolean[];
  /** Account, form or reference identifiers the action names (Form B, A/c 4471, ID 88231). */
  identifiers: string[];
};

/** The words that tell one line apart, lower-cased and significant only. */
const tokens = (text: string): string[] =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F]+/g, " ")
    .split(" ")
    .filter((w) => w.length > 2 && !/^\d+$/.test(w));

/** Whether `line`'s significant words are covered by `text`'s, and how many overlap. */
function overlap(line: string, text: string): number {
  const have = new Set(tokens(text));
  return tokens(line).filter((w) => have.has(w)).length;
}

/** Money as people write it in Indian paperwork: Rs. 1,870, ₹750, 1,870 rupees. */
const AMOUNT = /(?:rs\.?|₹|inr)\s?\d[\d,]*(?:\.\d+)?|\d[\d,]{2,}(?:\.\d+)?\s?(?:rupees|रुपये)/gi;

/** Account, form or reference identifiers: letters then digits with a separator, or a bare
    reference-style run (Form B, A/c 4471, ID 88231, Receipt 2027/118). */
const IDENTIFIER = /(?:form|a\/c|account|id|receipt|ref\.?|no\.?)\s?[a-z0-9][a-z0-9/.\-]{0,23}/gi;

/** Every dated, sourced action line of a draft, with the evidence the extract holds for it.
    Draft lines whose words the source never supports are listed too, marked "unverified" -
    a draft can be wrong, and the reader sees that rather than a confident lie. */
export function evidenceFor(draft: string, extract: string): ActionEvidence[] {
  const segments = sourceSegments(extract);
  const out: ActionEvidence[] = [];
  for (const line of proseLines(draft)) {
    if (line.kind !== "item") continue;
    const amounts = [...new Set((line.text.match(AMOUNT) ?? []).map((m) => m.trim()))];
    const amountsVerified = amounts.map((a) => extract.includes(a));
    const identifiers = [...new Set((line.text.match(IDENTIFIER) ?? []).map((m) => m.trim().replace(/[.,]$/, "")))];
    const dates = [...new Set(stated(line.text).filter((s) => s.form === "clear").map((s) => s.key))];
    const ranked = segments
      .map((segment) => ({ segment, hits: overlap(line.text, segment.text) }))
      .filter((r) => r.hits >= 2)
      .toSorted((a, b) => b.hits - a.hits)
      .map((r) => r.segment);
    const supported = ranked.length > 0 || (dates.length > 0 && segments.some((s) => stated(s.text).some((d) => d.key === dates[0] && d.form === "clear")));
    out.push({ what: line.text, status: supported ? "supported" : "unverified", segments: ranked.slice(0, 3), dates, amounts, amountsVerified, identifiers });
  }
  return out;
}
