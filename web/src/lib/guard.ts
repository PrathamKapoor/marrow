/** What stands between a public page and the Sarvam bill. */
import { AppError } from "./sarvam.ts";

const WINDOW_MS = 10 * 60_000;
const DAY_MS = 24 * 60 * 60_000;
/** Requests one visitor may make in ten minutes. */
const PER_VISITOR = { capture: 12, pulse: 20, translate: 40, speak: 40, refine: 20 };
/** Requests one server instance serves in a day, over all visitors. */
const PER_DAY = 600;
const MAX_VISITORS = 5000;

type Count = { n: number; until: number };

// shortcut: counts live in one server instance and reset with it, so they slow abuse but don't cap the
// bill. Use a shared store or Vercel's firewall rules if this page stays up after the hackathon.
const counts = new Map<string, Count>();

function hit(key: string, max: number, span: number, now: number): boolean {
  const old = counts.get(key);
  const count = old && old.until > now ? { ...old, n: old.n + 1 } : { n: 1, until: now + span };
  counts.set(key, count);
  return count.n <= max;
}

export function allow(route: keyof typeof PER_VISITOR, visitor: string, now = Date.now()): boolean {
  if (counts.size > MAX_VISITORS) for (const [key, c] of counts) if (c.until <= now) counts.delete(key);
  return hit(`${route} ${visitor}`, PER_VISITOR[route], WINDOW_MS, now) && hit("everyone", PER_DAY, DAY_MS, now);
}

/** Refuses other sites' pages and visitors who are over the limit. */
export function guard(route: keyof typeof PER_VISITOR, req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== req.headers.get("host")) {
    throw new AppError("This only answers its own page.", 403);
  }
  // Vercel sets this header itself, so a visitor can't choose it.
  const visitor = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!allow(route, visitor)) throw new AppError("That's the limit for this preview. Try again in ten minutes.", 429);
}

/** The JSON body of a request, no larger than `max` bytes. */
export async function readJson(req: Request, max = 64_000): Promise<Record<string, unknown>> {
  const text = await req.text();
  if (Buffer.byteLength(text) > max) throw new AppError("That's too much text for this preview.", 413);
  try {
    const got = JSON.parse(text);
    if (got && typeof got === "object" && !Array.isArray(got)) return got;
  } catch {}
  throw new AppError("The request isn't valid JSON.", 400);
}

/** `value` as text of 1 to `max` characters. */
export function text(value: unknown, name: string, max: number): string {
  if (typeof value !== "string" || !value.trim()) throw new AppError(`The ${name} is missing.`, 400);
  if (value.length > max) throw new AppError(`The ${name} is over this preview's ${max} characters.`, 413);
  return value;
}

export function problem(e: unknown): { error: string; status: number } {
  if (e instanceof AppError) return { error: e.message, status: e.status };
  console.error("route", e);
  return { error: "Something broke on our side. Try again.", status: 500 };
}

export function failure(e: unknown): Response {
  const { error, status } = problem(e);
  return Response.json({ error }, { status });
}
