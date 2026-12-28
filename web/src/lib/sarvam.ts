/** Every call to Sarvam. Imported by route handlers only, so the key never reaches the browser. */
import { checkDates } from "./dates.ts";
import { parseRefined, REFINE_SYSTEM, type Refined } from "./refine.ts";
import * as P from "./prompts.ts";
import type { Tool } from "./steps.ts";
import { audioType, chunks, clipped, lineCount, withMarkers, writtenIn, type LangCode } from "./text.ts";

const API = "https://api.sarvam.ai";
export const MODEL_105B = "sarvam-105b";
export const FAST_MODEL = "deepseekv4.1-flash-1214";
const CALL_TIMEOUT_MS = 60_000;
const DOC_POLL_MS = 1_000;
const DOC_MAX_POLLS = 120;
const MAX_GET_FAILURES = 3;
/** The Mac app drafts from whole documents. A public page needs a ceiling on what one click can cost. */
const MAX_DOCUMENT_CHARS = 24_000;
const PARTIAL_NOTE = "[Some pages of this document could not be read.]";

/** A failure with words that are safe to show. */
export class AppError extends Error {
  status: number;
  constructor(message: string, status = 502) {
    super(message);
    this.status = status;
  }
}

async function send(path: string, init: RequestInit): Promise<Response> {
  const key = process.env.SARVAM_API_KEY;
  if (!key) throw new AppError("This preview has no Sarvam key set, so nothing can run.", 503);
  let res: Response;
  try {
    res = await fetch(API + path, {
      ...init,
      headers: { ...init.headers, "api-subscription-key": key },
      signal: AbortSignal.timeout(CALL_TIMEOUT_MS),
    });
  } catch (e) {
    console.error("sarvam", path, (e as Error).name);
    throw new AppError("Sarvam didn't answer. Try again.", 504);
  }
  if (res.ok) return res;
  const body = clipped(await res.text().catch(() => ""), 300);
  // For the server log only. The visitor gets the plain sentence.
  console.error("sarvam", path, res.status, body);
  if (body.includes("maximum limit of 30 seconds")) throw new AppError("Recordings here can be 30 seconds long. The Mac app takes longer ones.", 413);
  if (body.includes("Failed to read the file")) throw new AppError("That file can't be read. Export it again, as .m4a, .mp3 or .wav for sound.", 422);
  if (res.status === 401 || res.status === 403) throw new AppError("Sarvam refused this preview's key.", 503);
  if (res.status === 429) throw new AppError("Sarvam is busy. Wait a minute and try again.", 503);
  throw new AppError(`Sarvam couldn't do that (${res.status}). Try again.`);
}

const postJson = async (path: string, body: unknown) =>
  (await send(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).json();

const badReply = () => new AppError("Sarvam's reply didn't make sense. Try again.");

// --- 105B and Token Factory ---

async function complete(model: string, system: string, user: string, schema?: { name: string; schema: string }, effort: "none" | "low" = "none"): Promise<string> {
  const reply = await postJson("/v2/chat/completions", {
    model,
    // "none" turns reasoning off.
    reasoning_effort: effort,
    // Reasoning is counted in the reply's length.
    max_tokens: effort === "none" ? 4096 : 12_288,
    messages: [{ role: "system", content: system }, { role: "user", content: user }],
    ...(schema && {
      response_format: { type: "json_schema", json_schema: { name: schema.name, strict: true, schema: JSON.parse(schema.schema) } },
    }),
  });
  const choice = reply?.choices?.[0];
  if (choice?.finish_reason && choice.finish_reason !== "stop") throw new AppError("The draft stopped early, so nothing was queued. Try again.");
  const content = choice?.message?.content;
  if (typeof content !== "string" || !content.trim()) throw badReply();
  return content.replace(/^(?:[ \t\r]*\n)+/, "");
}

/** A JSON object whose `keys` are all strings. */
function parseStrings<K extends string>(text: string, keys: K[]): Record<K, string> {
  let got: Record<string, unknown>;
  try {
    got = JSON.parse(text);
  } catch {
    throw badReply();
  }
  if (!got || keys.some((k) => typeof got[k] !== "string")) throw badReply();
  return got as Record<K, string>;
}

/** Wraps one Sarvam call, so a route can time it and show it. */
export type Run = <T>(call: { tool: Tool; doing: string; input: string }, work: () => Promise<T>, done: (made: T) => { result: string; output?: string }) => Promise<T>;
const quietly: Run = (_call, work) => work();

export type Attachment = { name: string; text: string };
export type Draft = { title: string; body: string };

/** Plans the work, then writes it, with the same prompts and rules as src/drafter.blood. */
export async function draft(prompt: string, attached: Attachment | null, model: string, run: Run = quietly): Promise<Draft> {
  const text = attached && clipped(attached.text, MAX_DOCUMENT_CHARS);
  const document = attached ? `<document path="${attached.name}">\n${text}\n</document>` : "";
  const tool = writer(model);
  const input = attached ? `The request and ${attached.name}` : "The request";
  const plan = await run(
    { tool, doing: "Planning the work", input },
    async () => parseStrings(await complete(model, P.PLAN_SYSTEM, document ? `${prompt}\n\n${document}` : prompt, { name: "plan", schema: P.PLAN_SCHEMA }), ["title", "shape", "action"]),
    (made) => ({ result: made.shape === "list" ? "Planned a list" : "Planned a letter or message", output: JSON.stringify(made, null, 2) }),
  );
  if (plan.action !== "save_draft") throw new AppError("Moving files needs the Mac app. This preview drafts text.", 422);
  if (!plan.title.trim()) throw badReply();
  const isList = plan.shape === "list";
  const isMemo = !!attached && !!audioType(attached.name);
  const rules = isList
    ? P.LIST_RULES + (isMemo ? P.MEMO_OPENING : P.DOCUMENT_OPENING)
    : P.PROSE_RULES + (isMemo ? "" : P.REPLY_RULES) + P.PROSE_ENDING;
  const task = document ? `${document}\n\n${prompt}\n\n${rules}` : isList ? prompt : `${prompt}\n\n${P.PROSE_ENDING}`;
  const body = await run(
    { tool, doing: "Writing the draft", input },
    () => complete(model, P.DRAFT_SYSTEM + (isList ? P.LIST_SHAPE : P.PROSE_SHAPE), task),
    (made) => ({ result: `Wrote ${made.split(/\s+/).length} words` }),
  );
  return { title: plan.title.trim(), body: attached && isList ? checkDates(body, text!) : body };
}

export const writer = (model: string): Tool => (model === FAST_MODEL ? "Token Factory" : "Sarvam 105B");

/** Changes an open draft, or answers a question about it. */
export async function refine(request: string, open: Draft & { source: string }, model: string): Promise<Refined> {
  const source = open.source ? `<document>\n${open.source}\n</document>\n\n` : "";
  const user = `${source}<draft title=${JSON.stringify(open.title)}>\n${open.body}\n</draft>\n\n<request>\n${request}\n</request>`;
  // Without reasoning, 105B mostly keeps items it was told to drop. With reasoning and a JSON schema it returns empty drafts.
  const made = parseRefined(await complete(model, REFINE_SYSTEM, user, undefined, model === MODEL_105B ? "low" : "none"));
  if (!made) throw badReply();
  return made;
}

/** A queue title and one line on what the file is, from Token Factory. */
export async function quickBrief(text: string): Promise<{ title: string; summary: string }> {
  const reply = await complete(FAST_MODEL, P.BRIEF_SYSTEM, clipped(text, 6000), { name: "brief", schema: P.BRIEF_SCHEMA });
  return parseStrings(reply, ["title", "summary"]);
}

// --- Document AI ---

const pause = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** Reads a job, riding out a few failures in a row. Reading costs nothing, unlike starting a job. */
async function getPatiently(path: string) {
  for (let failures = 1; ; failures++) {
    try {
      return await (await send(path, {})).json();
    } catch (e) {
      if (failures >= MAX_GET_FAILURES) throw e;
      await pause(DOC_POLL_MS);
    }
  }
}

type DocBlock = { text: string; reading_order: number };

export async function readDocument(file: Blob): Promise<string> {
  const form = new FormData();
  form.set("digital_text", "true");
  // Sarvam looks at the content, not the name, so the real file name stays private.
  form.set("file", file, "document");
  const { job_id: id } = await (await send("/doc-ai/v1/job/parse", { method: "POST", body: form })).json();
  if (typeof id !== "string" || !/^[a-z0-9_-]+$/.test(id)) throw badReply();
  for (let poll = 0; ; poll++) {
    if (poll === DOC_MAX_POLLS) throw new AppError("Reading the file took too long. Try a shorter one.", 504);
    await pause(DOC_POLL_MS);
    const { status } = await getPatiently(`/doc-ai/v1/job/${id}/status`);
    if (status === "completed" || status === "partially_completed") break;
    if (status === "failed" || status === "rejected") throw new AppError("Document AI couldn't read that file.", 422);
  }
  const results = await getPatiently(`/doc-ai/v1/job/${id}/results`);
  const docs: { partial?: boolean; pages: { blocks: DocBlock[] }[] }[] = results?.documents ?? [];
  const parts = docs
    .flatMap((d) => d.pages.flatMap((p) => p.blocks.toSorted((a, b) => a.reading_order - b.reading_order)))
    .map((b) => b.text.trim())
    .filter(Boolean);
  if (!parts.length) throw new AppError("No text was found in that file.", 422);
  const partial = results.status === "partially_completed" || docs.some((d) => d.partial);
  return [...parts, ...(partial ? [PARTIAL_NOTE] : [])].join("\n\n");
}

// --- Saaras ---

export async function transcribe(file: Blob, mime: string): Promise<string> {
  const form = new FormData();
  form.set("model", "saaras:v4");
  form.set("mode", "transcribe");
  form.set("file", new Blob([file], { type: mime }), "document");
  const { transcript } = await (await send("/speech-to-text", { method: "POST", body: form })).json();
  if (typeof transcript !== "string") throw badReply();
  if (!transcript.trim()) throw new AppError("No speech was heard in that recording.", 422);
  return transcript.trim();
}

// --- Prism ---

export type Facts = { file_name: string; kind: string; size_bytes: number; text: string };
export type Verdict = { chore: number; review: number; ignore: number; matters: number };
export type Route = "auto" | "review" | "snooze";

/** src/prism.blood: anything that isn't clearly a chore or clearly noise goes to the person. */
export function gate(v: Verdict): Route {
  if (v.chore >= 0.9 && v.matters <= 0.2) return "auto";
  if (v.ignore >= 0.9 && v.matters <= 0.2) return "snooze";
  return "review";
}

export async function triage(state: Facts): Promise<Verdict> {
  const reply = await postJson("/v2/systemone", { model: "sarvam-prism", state, questions: JSON.parse(P.QUESTIONS) });
  const odds = reply?.answers?.route?.probabilities;
  const v = { chore: odds?.chore, review: odds?.review, ignore: odds?.ignore, matters: reply?.answers?.matters?.noul };
  if (Object.values(v).some((p) => typeof p !== "number" || !(p >= 0 && p <= 1))) throw badReply();
  return v;
}

// --- Translate ---

async function translateChunk(input: string, from: LangCode, to: LangCode): Promise<string> {
  if (from === to) return input;
  const reply = await postJson("/translate", {
    model: "sarvam-translate:v1",
    mode: "formal",
    input,
    source_language_code: from,
    target_language_code: to,
  });
  if (typeof reply?.translated_text !== "string" || !reply.translated_text.trim()) throw badReply();
  return reply.translated_text.trim();
}

/** Translates a passage. Translate sometimes adds an item of its own to a list, so a reply with other lines than the passage is done again line by line. */
async function translateLines(core: string, from: LangCode, to: LangCode): Promise<string> {
  const whole = withMarkers(core, await translateChunk(core, from, to));
  if (lineCount(whole) === lineCount(core)) return whole;
  const lines = core.split("\n").map(async (line) => (line.trim() ? withMarkers(line, (await translateChunk(line, from, to)).replace(/\s*\n\s*/g, " ")) : line));
  return (await Promise.all(lines)).join("\n");
}

export async function translateDraft({ title, body }: Draft, to: LangCode): Promise<Draft> {
  // Taken from the text, because a wrong source language comes back as English without an error.
  const from = writtenIn(body);
  const parts = chunks(body, 1800).map(async (chunk) => {
    const core = chunk.trim();
    if (!core) return chunk;
    const start = chunk.indexOf(core);
    const text = await translateLines(core, from, to);
    return chunk.slice(0, start) + text + chunk.slice(start + core.length);
  });
  const [heading, ...texts] = await Promise.all([translateChunk(title, writtenIn(title), to), ...parts]);
  return { title: heading, body: texts.join("") };
}

// --- Bulbul ---

/** src/bulbul.blood: a voice made for each language. */
export const VOICES: Record<LangCode, string> = {
  "en-IN": "simran_en_narration",
  "hi-IN": "shilpa_hi_narration",
  "mr-IN": "ritu_mr_narration",
  "ta-IN": "meenakshi_ta_narration",
  "te-IN": "lavanya_te_narration",
  "kn-IN": "chaitra_kn_narration",
  "ml-IN": "nimisha_ml_companion",
  "bn-IN": "roopa_bn_conversational",
  "gu-IN": "pooja_gu_conversational",
  "pa-IN": "harpreet_pa_narration",
  "od-IN": "debasish_or_narration",
};

/** One piece of a draft as a WAV file. */
export async function speak(text: string, lang: LangCode): Promise<Buffer<ArrayBuffer>> {
  const reply = await postJson("/text-to-speech", { model: "bulbul:v4-flash", text, language_code: lang, speaker: VOICES[lang] });
  const wav = Buffer.from(String(reply?.audios?.[0] ?? ""), "base64");
  if (wav.toString("latin1", 0, 4) !== "RIFF" || wav.toString("latin1", 8, 12) !== "WAVE") throw badReply();
  return wav;
}
