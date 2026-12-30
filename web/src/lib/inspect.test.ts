import assert from "node:assert/strict";
import { test } from "node:test";
import { imageKind, imagePixels, inspectPdf } from "./inspect.ts";

/** A PDF with `pages` uncompressed page objects, built the way a toy generator would. */
function flatPdf(pages: number, extra = ""): Uint8Array {
  let body = "%PDF-1.4\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n2 0 obj << /Type /Pages /Kids [";
  for (let i = 0; i < pages; i++) body += `${3 + i} 0 R `;
  body += `] /Count ${pages} >> endobj\n`;
  for (let i = 0; i < pages; i++) body += `${3 + i} 0 obj << /Type /Page /Parent 2 0 R >> endobj\n`;
  body += extra;
  return new TextEncoder().encode(`${body}trailer << /Root 1 0 R >>\n%%EOF\n`);
}

const png = (width: number, height: number): Uint8Array => {
  const bytes = new Uint8Array(24);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 0);
  const view = new DataView(bytes.buffer);
  view.setUint32(16, width);
  view.setUint32(20, height);
  return bytes;
};

test("a flat PDF's pages are counted from its structure", () => {
  assert.deepEqual(inspectPdf(flatPdf(3)), { isPdf: true, encrypted: false, pages: 3 });
  assert.deepEqual(inspectPdf(new TextEncoder().encode("hello")), { isPdf: false, encrypted: false, pages: null });
});

test("pages packed inside streams are not invented", () => {
  // The /Type /Page words live inside a compressed object stream; only /Count 12 states the size.
  const hidden = "%PDF-1.7\n1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n" +
    "2 0 obj << /Type /Pages /Count 12 >> endobj\n" +
    "5 0 obj << /Length 40 >>\nstream\n" +
    "GARBAGE /Type /Page /Type /Page /Type /Page\n" +
    "endstream\nendobj\ntrailer << /Root 1 0 R >>\n%%EOF\n";
  const got = inspectPdf(new TextEncoder().encode(hidden));
  assert.equal(got.isPdf, true);
  assert.equal(got.pages, 12, "the declared count wins");
  assert.equal(got.encrypted, false);
});

test("an encrypted PDF says so", () => {
  const got = inspectPdf(flatPdf(1, "3 0 obj << /Filter /Standard /Encrypt ... >> endobj\n"));
  assert.equal(got.encrypted, true);
});

test("a /Pages word is not a page object", () => {
  const got = inspectPdf(flatPdf(0, "9 0 obj << /Type /Pages /Count 5 >> endobj\n"));
  assert.equal(got.pages, 5, "the tree's count");
  const none = inspectPdf(new TextEncoder().encode("%PDF-1.4\n1 0 obj << /Type /Font >> endobj\n%%EOF"));
  assert.equal(none.pages, null, "no pages declared at all");
});

test("pictures are known by their first bytes, not their name", () => {
  assert.equal(imageKind(png(100, 200)), "png");
  assert.equal(imagePixels(png(4000, 3000)), 12_000_000);
  const jpeg = new Uint8Array([
    0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x00, 0x00, 0x01,
    0x00, 0x01, 0x00, 0x00, 0xff, 0xc0, 0x00, 0x11, 0x08, 0x07, 0x80, 0x04, 0x38, 0x03, 0x01,
  ]);
  assert.equal(imageKind(jpeg), "jpeg");
  assert.equal(imagePixels(jpeg), 1080 * 1920);
  assert.equal(imageKind(new TextEncoder().encode("<script>alert(1)</script>")), null);
  assert.equal(imagePixels(png(0, 10)), null);
});
