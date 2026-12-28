/**
 * Runs the seven products and saves what came back, for the parts of the page that show a recording:
 * the hero's run, the odds, the voices and every latency. Needs SARVAM_API_KEY and macOS (`afconvert`).
 *   npm run record
 */
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { draft, gate, MODEL_105B, quickBrief, readDocument, speak, transcribe, translateDraft, triage, type Run } from "../src/lib/sarvam.ts";
import type { Step, Tool } from "../src/lib/steps.ts";
import { LANGUAGES, sortOf } from "../src/lib/text.ts";

const ROUNDS = 5;
const web = new URL("../", import.meta.url);
const file = (path: string) => new URL(path, web);
const LINE = "The water tank will be cleaned on 16 January. Store enough water the evening before.";
const MEMO = "Okay, reminder. The lift in B wing has been stuck since Monday, and my grandmother can't use the stairs. I need to write to the society secretary and ask when it will be fixed. Keep it polite, but firm.";
const ASK = "Make a checklist of what I have to do, with the dates.";

const times: Record<string, number[]> = {};
async function timed<T>(name: string, work: () => Promise<T>): Promise<T> {
  const from = performance.now();
  const made = await work();
  (times[name] ??= []).push(Math.round(performance.now() - from));
  return made;
}
const each = async <T,>(work: (round: number) => Promise<T>): Promise<T[]> => {
  const made: T[] = [];
  for (let i = 0; i < ROUNDS; i++) made.push(await work(i));
  return made;
};
const m4a = (wav: Buffer, to: string) => {
  const from = join(mkdtempSync(join(tmpdir(), "marrow-")), "a.wav");
  writeFileSync(from, wav);
  execFileSync("afconvert", ["-f", "m4af", "-d", "aac", "-b", "48000", from, file(to).pathname]);
};
/** Loudness in `bars` steps from 0 to 1, from the samples of a 16-bit WAV. */
function loudness(wav: Buffer, bars: number): number[] {
  const at = wav.indexOf("data") + 8;
  const pcm = new Int16Array(wav.buffer.slice(wav.byteOffset + at, wav.byteOffset + at + ((wav.length - at) & ~1)));
  const size = Math.floor(pcm.length / bars);
  const all = Array.from({ length: bars }, (_, i) => Math.sqrt(pcm.slice(i * size, (i + 1) * size).reduce((s, v) => s + v * v, 0) / size));
  const top = Math.max(...all);
  return all.map((v) => Number((v / top).toFixed(2)));
}

const circular = new Blob([readFileSync(file("public/society-circular.pdf"))]);
const memoWav = await speak(MEMO, "en-IN");
m4a(memoWav, "public/voice-memo.m4a");
const memo = new Blob([readFileSync(file("public/voice-memo.m4a"))]);
const FILES = [
  { name: "wallpaper-pack.zip", size: 480_000 },
  { name: "electricity-bill-january.pdf", size: 210_000 },
  { name: "film.mp4.crdownload", size: 91_000_000 },
];

const steps: Step[] = [];
const run = (saved: Step[] | null): Run => async ({ tool, doing, input }, work, done) => {
  const from = performance.now();
  const made = await work();
  const ms = Math.round(performance.now() - from);
  if (doing === "Writing the draft") (times[tool] ??= []).push(ms);
  const came = done(made);
  saved?.push({ id: saved.length + 1, tool: tool as Tool, status: "done", words: came.result, input, output: came.output, ms });
  return made;
};

const [texts, odds, heard] = await Promise.all([
  each(() => timed("Document AI", () => readDocument(circular))),
  each((i) => timed("Prism", async () => {
    const f = FILES[i % FILES.length];
    return { ...f, odds: await triage({ file_name: f.name, kind: sortOf(f.name).folder, size_bytes: f.size, text: "" }) };
  })),
  each(() => timed("Saaras", () => transcribe(memo, "audio/mp4"))),
]);
const text = texts[0];
steps.push({ id: 1, tool: "Document AI", status: "done", words: `Read ${text.length} characters`, input: "society-circular.pdf", ms: times["Document AI"][0] });
const drafts = await each((i) => draft(ASK, { name: "society-circular.pdf", text }, MODEL_105B, run(i ? null : steps)));
const names = await each(() => timed("Token Factory", () => quickBrief(text)));
steps.splice(2, 0, { id: 4, tool: "Token Factory", status: "done", words: `Named it "${names[0].title}"`, input: "society-circular.pdf", output: names[0].summary, ms: times["Token Factory"][0] });

const lines: Record<string, string> = { "en-IN": LINE };
for (const { code } of LANGUAGES) {
  if (code !== "en-IN") lines[code] = (await timed("Translate", () => translateDraft({ title: "Water", body: LINE }, code))).body;
  m4a(await timed("Bulbul", () => speak(lines[code], code)), `public/voices/${code}.m4a`);
}

const median = (all: number[]) => all.toSorted((a, b) => a - b)[Math.floor(all.length / 2)];
writeFileSync(
  file("src/lib/recorded.json"),
  `${JSON.stringify(
    {
      on: new Date().toISOString().slice(0, 10),
      latency: Object.fromEntries(Object.entries(times).map(([name, all]) => [name, { median: median(all), runs: all.length }])),
      run: { steps, title: names[0].title, body: drafts[0].body },
      files: odds.slice(0, FILES.length).map((f) => ({ ...f, folder: sortOf(f.name).folder, route: gate(f.odds) })),
      lines,
      memo: { text: heard[0], bars: loudness(memoWav, 56) },
    },
    null,
    1,
  )}\n`,
);
console.log(times, drafts.map((d) => d.body).join("\n\n---\n\n"));
