import { failure, guard, readJson, text } from "@/lib/guard";
import { MAX_SOURCE } from "@/lib/refine";
import { FAST_MODEL, MODEL_105B, refine } from "@/lib/sarvam";
import { clipped, MAX_BODY, MAX_PROMPT, MAX_TITLE } from "@/lib/text";

export const maxDuration = 60;

/** Room for a full draft and source in a script that takes three bytes a letter. */
const MAX_JSON_BYTES = 90_000;

/** Changes the open draft in place. An empty body means the draft stays, and `reply` answers a question. */
export async function POST(req: Request) {
  try {
    guard("refine", req);
    const body = await readJson(req, MAX_JSON_BYTES);
    const request = text(body.request, "request", MAX_PROMPT);
    const open = {
      title: text(body.title, "title", MAX_TITLE + 1),
      body: text(body.body, "draft", MAX_BODY),
      source: typeof body.source === "string" ? clipped(body.source, MAX_SOURCE) : "",
    };
    const made = await refine(request, open, body.model === "deepseek" ? FAST_MODEL : MODEL_105B);
    return Response.json({
      reply: clipped(made.reply, MAX_PROMPT),
      title: clipped(made.title || open.title, MAX_TITLE),
      body: clipped(made.body, MAX_BODY - 1),
    });
  } catch (e) {
    return failure(e);
  }
}
