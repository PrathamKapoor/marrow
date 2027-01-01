import assert from "node:assert/strict";
import { test } from "node:test";
import { evidenceFor, sourceSegments } from "./evidence.ts";

const extract = `SUNRISE APARTMENTS RESIDENTS' WELFARE SOCIETY

1. Annual maintenance charges of Rs. 6,200 per flat are due on 15 January 2027. A late fee of Rs. 100 applies after the due date.

2. The lift overhaul contractor will work from 20 January 2027 to 22 January 2027.

Submit Form B to the office by 31 January 2027.`;

const draft = `1. 15 January 2027: Pay maintenance of Rs. 6,200
2. 20 January 2027 to 22 January 2027: Lift will not run
3. 31 January 2027: Submit Form B
4. 5 March 2027: Repaint the whole building`;

test("an invented amount is named as unverified even when the action is supported", () => {
  const made = evidenceFor("1. 15 January 2027: Pay maintenance of Rs. 9,999", extract);
  assert.equal(made[0].status, "supported", "the words match, the money does not");
  assert.deepEqual(made[0].amounts, ["Rs. 9,999"]);
  assert.deepEqual(made[0].amountsVerified, [false], "Rs. 9,999 appears nowhere in the source");
});

test("a verbatim amount verifies", () => {
  const made = evidenceFor("1. 15 January 2027: Pay maintenance of Rs. 6,200", extract);
  assert.deepEqual(made[0].amountsVerified, [true]);
});

test("form and reference identifiers are carried for the reader", () => {
  const made = evidenceFor("1. 31 January 2027: Submit Form B, A/c 4471", extract);
  assert.ok(made[0].identifiers.some((i) => i.toLowerCase().startsWith("form b")));
  assert.ok(made[0].identifiers.some((i) => i.includes("4471")));
});

test("a keyword inside an ordinary word is not read as a reference", () => {
  // "enough" holds "no", "outside" holds "id", and "the proxy form to" is prose. Printing them
  // as references would dress a fragment up as a fact the source supports.
  const made = evidenceFor(
    "1. 15 January 2027: store enough water in the evening for the next day\n2. 29 January 2027: give a signed proxy form to the office",
    "15 January 2027: store enough water in the evening for the next day.\n29 January 2027: give a signed proxy form to the office.",
  );
  assert.deepEqual(made[0].identifiers, [], "enough must not yield a reference");
  assert.deepEqual(made[1].identifiers, [], "form to is prose, not a reference");
});

test("a reference the source does not hold is still reported, so the check stays meaningful", () => {
  const made = evidenceFor("1. 31 January 2027: Submit Form C", extract);
  assert.ok(made[0].identifiers.some((i) => i.startsWith("Form C")));
});

test("an amount does not swallow the comma that ends its clause", () => {
  const made = evidenceFor("1. 20 January 2027: pay maintenance of Rs 7,500, by UPI", "Pay Rs 7,500 by UPI.");
  assert.deepEqual(made[0].amounts, ["Rs 7,500"]);
  assert.deepEqual(made[0].amountsVerified, [true], "the amount in the source verifies");
});

test("the extract becomes paragraph segments in reading order, without invented pages", () => {
  const made = sourceSegments(extract);
  assert.equal(made.length, 4);
  assert.deepEqual(made.map((s) => s.index), [0, 1, 2, 3]);
  assert.ok(made[1].text.includes("Rs. 6,200"));
});

test("an extract with no blank lines is split by line, so coverage means something", () => {
  // A PDF page read line by line: one segment would let any two shared words anywhere in the
  // page vouch for an action, which is exactly the false confidence this must not give.
  const page = "Gulmohar Court Residents' Society\nCircular 27: tank cleaning\n15 January 2027: store water\n20 January 2027: pay Rs 7,500";
  const made = sourceSegments(page);
  assert.equal(made.length, 4);
  assert.equal(made[2].text, "15 January 2027: store water");
  // A sourced line still finds its own line, and only that line.
  const found = evidenceFor("1. 20 January 2027: pay Rs 7,500", page);
  assert.equal(found[0].status, "supported");
  assert.deepEqual(found[0].segments.map((s) => s.index), [3]);
});

test("an extract that does have blank lines keeps them as the paragraph breaks", () => {
  const made = sourceSegments("One line\nstill the first block\n\nA second paragraph");
  assert.equal(made.length, 2);
  assert.equal(made[0].text, "One line still the first block");
});

test("sourced actions are supported with their segments; invented ones stay unverified", () => {
  const made = evidenceFor(draft, extract);
  assert.equal(made.length, 4);
  assert.equal(made[0].status, "supported");
  assert.ok(made[0].segments.some((s) => s.text.includes("Rs. 6,200")));
  assert.deepEqual(made[0].amounts, ["Rs. 6,200"]);
  assert.deepEqual(made[0].dates, [20270115]);
  assert.equal(made[1].status, "supported");
  assert.equal(made[2].status, "supported");
  // No page, paragraph or passage of the repainting line exists in the source.
  assert.equal(made[3].status, "unverified");
  assert.deepEqual(made[3].segments, []);
});

test("a Marathi action is supported by its Marathi source words", () => {
  const marathi = `1. 15 जानेवारी 2027: देखभाल शुल्क ६,२०० रुपये भरा`;
  const src = "देखभाल शुल्क ६,२०० रुपये १५ जानेवारी २०२७ रोजी आत असावे.";
  const made = evidenceFor(marathi, src);
  assert.equal(made[0].status, "supported");
});

test("an ambiguous date never claims support through a guess", () => {
  const made = evidenceFor("1. 01/02/2027: Something vague", "Nothing here mentions it.");
  assert.equal(made[0].status, "unverified");
});
