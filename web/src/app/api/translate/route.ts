import { AppError, translateDraft } from "@/lib/sarvam";
import { failure, guard, readJson, text } from "@/lib/guard";
import { isLanguage, MAX_BODY, MAX_TITLE } from "@/lib/text";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    guard("translate", req);
    const body = await readJson(req);
    if (!isLanguage(body.to)) throw new AppError("Marrow doesn't write that language.", 400);
    const draft = { title: text(body.title, "title", MAX_TITLE + 1), body: text(body.body, "draft", MAX_BODY) };
    return Response.json(await translateDraft(draft, body.to));
  } catch (e) {
    return failure(e);
  }
}
