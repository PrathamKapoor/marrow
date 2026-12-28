import { AppError, speak } from "@/lib/sarvam";
import { failure, guard, readJson, text } from "@/lib/guard";
import { isLanguage, MAX_SPOKEN } from "@/lib/text";

export const maxDuration = 60;

/** One piece of a draft as WAV. The page asks for the next piece only while it is still playing. */
export async function POST(req: Request) {
  try {
    guard("speak", req);
    const body = await readJson(req);
    if (!isLanguage(body.lang)) throw new AppError("Marrow doesn't speak that language.", 400);
    const wav = await speak(text(body.text, "text", MAX_SPOKEN * 2), body.lang);
    return new Response(wav, { headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" } });
  } catch (e) {
    return failure(e);
  }
}
