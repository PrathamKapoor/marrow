/** What a file's bytes say it is, read without a parser library and without decompressing anything. */

/** A `/Type /Page` page object, as long as nothing follows the word. */
const PAGE_OBJECT = "/Type";

function latin(bytes: Uint8Array, at: number, word: string): boolean {
  if (at < 0 || at + word.length > bytes.length) return false;
  for (let i = 0; i < word.length; i++) if (bytes[at + i] !== word.charCodeAt(i)) return false;
  return true;
}

/** Where `word` appears in `bytes`, from `from` on. */
function indexOfWord(bytes: Uint8Array, word: string, from: number): number {
  outer: for (let i = Math.max(0, from); i <= bytes.length - word.length; i++) {
    for (let j = 0; j < word.length; j++) if (bytes[i + j] !== word.charCodeAt(j)) continue outer;
    return i;
  }
  return -1;
}

export type PdfReport = { isPdf: boolean; encrypted: boolean; /** null when the pages hide in compressed object streams. */ pages: number | null };

/**
 * Counts the page objects a PDF declares, reading its structure and skipping every
 * `stream … endstream` region, where compressed object streams hide their pages. Nothing is
 * decompressed: the count covers only what the file states in plain sight, which is why it can
 * come back `null` rather than a made-up number.
 */
export function inspectPdf(bytes: Uint8Array): PdfReport {
  const isPdf = latin(bytes, 0, "%PDF-");
  if (!isPdf) return { isPdf: false, encrypted: false, pages: null };
  // Regions outside streams, where the object dictionary lives.
  let encrypted = false;
  let pageObjects = 0;
  let declared = 0;
  let at = 0;
  for (;;) {
    const next = nextStreamBoundary(bytes, at);
    const outside = next ? next.start : bytes.length;
    for (let i = at; i < outside; i++) {
      if (!encrypted && latin(bytes, i, "/Encrypt")) encrypted = true;
      if (!latin(bytes, i, "/Type") || bytes[i + "/Type".length] !== 32) continue;
      let j = i + "/Type".length + 1;
      while (j < bytes.length && (bytes[j] === 32 || bytes[j] === 9)) j++;
      if (!latin(bytes, j, "/Page")) continue;
      const after = bytes[j + "/Page".length];
      if (after && ((after >= 65 && after <= 90) || (after >= 97 && after <= 122) || (after >= 48 && after <= 57))) {
        // "/Pages": the page tree states its whole size in /Count; take the largest it admits.
        for (let k = j; k < Math.min(outside, j + 400); k++) {
          if (!latin(bytes, k, "/Count")) continue;
          const num = numberAfter(bytes, k + "/Count".length, outside);
          if (num !== null && num > declared) declared = num;
        }
        continue;
      }
      pageObjects += 1;
    }
    if (!next) break;
    at = next.end;
  }
  return { isPdf, encrypted, pages: declared || (pageObjects ? pageObjects : null) };
}

/** Where the next `stream … endstream` region starts and ends, or null when none is left. */
function nextStreamBoundary(bytes: Uint8Array, from: number): { start: number; end: number } | null {
  for (let i = from; i < bytes.length - 6; i++) {
    if (!latin(bytes, i, "stream")) continue;
    // "endstream" holds the word too; only a bare "stream" opens a region.
    if (latin(bytes, i - 3, "end")) continue;
    let body = i + "stream".length;
    if (bytes[body] === 13) body += 1;
    if (bytes[body] === 10) body += 1;
    const end = indexOfWord(bytes, "endstream", body);
    if (end === -1) return null;
    return { start: body, end: end + "endstream".length };
  }
  return null;
}

/** The whole number after `at`, with its spaces, or null. */
function numberAfter(bytes: Uint8Array, at: number, end: number): number | null {
  let i = at;
  while (i < end && (bytes[i] === 32 || bytes[i] === 9)) i++;
  let made = 0;
  let digits = 0;
  while (i < end && bytes[i] >= 48 && bytes[i] <= 57) {
    made = made * 10 + (bytes[i] - 48);
    digits += 1;
    i += 1;
  }
  return digits ? made : null;
}

/** The picture format the first bytes declare, or null when they declare none of ours. */
export function imageKind(bytes: Uint8Array): "png" | "jpeg" | "tiff" | null {
  if (bytes.length > 8 && bytes[0] === 0x89 && latin(bytes, 1, "PNG")) return "png";
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpeg";
  if (bytes.length > 4 && ((latin(bytes, 0, "II") && bytes[2] === 42 && bytes[3] === 0) || (bytes[0] === 77 && bytes[1] === 77 && bytes[2] === 0 && bytes[3] === 42))) return "tiff";
  return null;
}

/** The pixels a PNG or JPEG declares, or null when this format's size isn't worth parsing here. */
export function imagePixels(bytes: Uint8Array): number | null {
  const kind = imageKind(bytes);
  if (kind === "png" && bytes.length >= 24) {
    const width = (bytes[16] << 24) | (bytes[17] << 16) | (bytes[18] << 8) | bytes[19];
    const height = (bytes[20] << 24) | (bytes[21] << 16) | (bytes[22] << 8) | bytes[23];
    return width > 0 && height > 0 ? width * height : null;
  }
  if (kind === "jpeg") {
    let at = 2;
    while (at + 9 < bytes.length) {
      if (bytes[at] !== 0xff) return null;
      const marker = bytes[at + 1];
      const size = (bytes[at + 2] << 8) | bytes[at + 3];
      // SOF0–SOF15 carry the size, except DHT (C4), JPG (C8) and DAC (CC).
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        const height = (bytes[at + 5] << 8) | bytes[at + 6];
        const width = (bytes[at + 7] << 8) | bytes[at + 8];
        return width > 0 && height > 0 ? width * height : null;
      }
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        at += 2;
        continue;
      }
      at += 2 + size;
    }
  }
  return null;
}
