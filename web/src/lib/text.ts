/** Pure text rules shared by the page and the API routes, mirrored from src/*.blood. */

/** src/translate.blood. Odia is "od-IN": the API refuses "or-IN". */
export const LANGUAGES = [
  { code: "en-IN", label: "EN", name: "English", own: "English" },
  { code: "hi-IN", label: "HI", name: "Hindi", own: "हिन्दी" },
  { code: "mr-IN", label: "MR", name: "Marathi", own: "मराठी" },
  { code: "ta-IN", label: "TA", name: "Tamil", own: "தமிழ்" },
  { code: "te-IN", label: "TE", name: "Telugu", own: "తెలుగు" },
  { code: "kn-IN", label: "KN", name: "Kannada", own: "ಕನ್ನಡ" },
  { code: "ml-IN", label: "ML", name: "Malayalam", own: "മലയാളം" },
  { code: "bn-IN", label: "BN", name: "Bengali", own: "বাংলা" },
  { code: "gu-IN", label: "GU", name: "Gujarati", own: "ગુજરાતી" },
  { code: "pa-IN", label: "PA", name: "Punjabi", own: "ਪੰਜਾਬੀ" },
  { code: "od-IN", label: "OR", name: "Odia", own: "ଓଡ଼ିଆ" },
] as const;

export type LangCode = (typeof LANGUAGES)[number]["code"];

export const isLanguage = (code: unknown): code is LangCode => LANGUAGES.some((l) => l.code === code);
export const languageName = (code: string) => LANGUAGES.find((l) => l.code === code)?.name ?? code;

export const MAX_TITLE = 160;
export const MAX_PROMPT = 1000;
export const MAX_BODY = 6000;
/** Characters in one Bulbul call. The Mac app sends 800, but Vercel also caps a reply at 4.5 MB of sound. */
export const MAX_SPOKEN = 600;
/** Vercel refuses request bodies over 4.5 MB, and the form around the file needs some room. */
export const MAX_FILE_BYTES = 4_000_000;
export const MAX_RECORDING_SECONDS = 29;

export function clipped(text: string, max: number): string {
  const chars = [...text];
  return chars.length > max ? `${chars.slice(0, max).join("").trimEnd()}…` : text;
}

/** `text` cut into pieces of at most `max` characters, at line ends where it can. Together they are `text`. */
export function chunks(text: string, max: number): string[] {
  const parts: string[] = [];
  let rest = [...text];
  while (rest.length > max) {
    const head = rest.slice(0, max);
    const cut = head.lastIndexOf("\n") + 1 || head.lastIndexOf(" ") + 1 || max;
    parts.push(rest.slice(0, cut).join(""));
    rest = rest.slice(cut);
  }
  return rest.length ? [...parts, rest.join("")] : parts;
}

const SCRIPTS: LangCode[] = ["hi-IN", "bn-IN", "pa-IN", "gu-IN", "od-IN", "ta-IN", "te-IN", "kn-IN", "ml-IN"];

/** The language most letters belong to. Devanagari counts as Hindi: the letters can't tell Marathi apart. */
export function writtenIn(text: string): LangCode {
  const counts = SCRIPTS.map(() => 0);
  let latin = 0;
  for (const char of text) {
    const c = char.codePointAt(0)!;
    if (/[A-Za-z]/.test(char)) latin += 1;
    if (c >= 0x0900 && c < 0x0d80) counts[(c - 0x0900) >> 7] += 1;
  }
  const most = Math.max(...counts);
  return most > latin ? SCRIPTS[counts.indexOf(most)] : "en-IN";
}

/** The Markdown mark a line starts with, such as "- ", "2. " or "## ". */
const marker = (line: string) => /^ *(?:\d+[.)]|#+|[-*+>]) /.exec(line)?.[0] ?? "";

const filled = (text: string) => text.split("\n").filter((l) => l.trim());
export const lineCount = (text: string) => filled(text).length;

/** Puts list and heading marks back where a translation dropped them. Lines pair up by order. */
export function withMarkers(before: string, after: string): string {
  // Translate sometimes opens a bare list with a line of its own, such as "Translation in Odia:".
  const [first, ...rest] = filled(after);
  if (marker(before.trimStart()) && rest.length === filled(before).length && !marker(first) && first.trim().endsWith(":")) return withMarkers(before, rest.join("\n"));
  const marks = filled(before).map(marker);
  if (filled(after).length !== marks.length) return after;
  let at = 0;
  return after
    .split("\n")
    .map((line) => {
      if (!line.trim()) return "";
      const mark = marks[at++];
      return marker(line) ? line : `${mark}${line.trim()}`;
    })
    .join("\n");
}

export type Line = { kind: "heading" | "body" | "item"; marker: string; text: string };

const plain = (text: string) =>
  text
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|`)(.+?)\1/g, "$2")
    .replace(/(^|[^\w*])\*([^*\s][^*]*)\*(?!\w)/g, "$1$2");

/** A Markdown draft as lines to show, without raw marks. */
// shortcut: one line in, one line out. Use a parser if drafts ever hold tables or nested lists.
export function proseLines(markdown: string): Line[] {
  return markdown
    .split("\n")
    .filter((l) => l.trim() && !/^\s*([-*_] ?){3,}$/.test(l) && !/^```/.test(l))
    .map((line) => {
      const mark = marker(line).trim();
      const text = plain(line.slice(marker(line).length).trim());
      if (mark.startsWith("#")) return { kind: "heading", marker: "", text };
      if (!mark || mark === ">") return { kind: "body", marker: "", text };
      return { kind: "item", marker: /\d/.test(mark) ? mark : "•", text };
    });
}

/** What is read out for a draft, in pieces short enough for one call each. */
export function spokenPieces(title: string, body: string): string[] {
  const lines = proseLines(body).map((l) => (l.marker.endsWith(".") ? `${l.marker} ${l.text}` : l.text));
  return chunks([title.trim(), ...lines].join("\n"), MAX_SPOKEN)
    .map((p) => p.trim())
    .filter((p) => /[\p{L}\p{N}]/u.test(p));
}

const extension = (name: string) => (name.includes(".") ? name.split(".").pop()!.toLowerCase() : "");

/** The type Saaras is sent for a recording, or undefined for anything that isn't one. */
export const audioType = (name: string) =>
  ({ wav: "audio/wav", mp3: "audio/mpeg", m4a: "audio/mp4" })[extension(name)];

export type Reader = "document" | "speech" | "plain" | "none";

const FOLDERS: [string, Reader, string[]][] = [
  ["PDFs", "document", ["pdf"]],
  ["Images", "document", ["png", "jpg", "jpeg", "tif", "tiff"]],
  ["Images", "none", ["heic", "gif", "webp", "svg"]],
  ["Documents", "plain", ["txt", "md"]],
  ["Documents", "none", ["doc", "docx", "pages", "rtf", "odt", "ppt", "pptx", "key", "epub"]],
  ["Spreadsheets", "plain", ["csv"]],
  ["Spreadsheets", "none", ["xls", "xlsx", "numbers"]],
  ["Archives", "none", ["zip", "tar", "gz", "tgz", "7z", "rar"]],
  ["Installers", "none", ["dmg", "pkg"]],
  ["Videos", "none", ["mp4", "mov", "mkv", "webm"]],
  ["Audio", "speech", ["mp3", "m4a", "wav"]],
  ["Audio", "none", ["flac"]],
];

/** The folder a file is sorted into, and how it is read. Code picks the folder, never a model. */
export function sortOf(name: string): { folder: string; reader: Reader } {
  const found = FOLDERS.find(([, , exts]) => exts.includes(extension(name)));
  return found ? { folder: found[0], reader: found[1] } : { folder: "Other", reader: "none" };
}

/** A file name for a draft, from its title. */
export function draftFileName(title: string): string {
  const slug = title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
  return `${[...slug].slice(0, 60).join("") || "draft"}.md`;
}
