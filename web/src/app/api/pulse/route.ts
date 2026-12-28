import { failure, guard, readJson, text } from "@/lib/guard";
import { gate, triage } from "@/lib/sarvam";
import { clipped, sortOf } from "@/lib/text";

/** Prism's odds on a dropped file. It gets the name, kind and size, and the start of a text file. */
export async function POST(req: Request) {
  try {
    guard("pulse", req);
    const body = await readJson(req);
    const name = text(body.name, "file name", 255);
    const size = Number(body.size);
    if (!Number.isSafeInteger(size) || size < 0) return Response.json({ error: "The file size is missing." }, { status: 400 });
    const { folder } = sortOf(name);
    const start = typeof body.text === "string" ? clipped(body.text, 2000) : "";
    const odds = await triage({ file_name: name, kind: folder, size_bytes: size, text: start });
    return Response.json({ route: gate(odds), folder, odds });
  } catch (e) {
    return failure(e);
  }
}
