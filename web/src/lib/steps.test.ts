import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRunEvent } from "./steps.ts";

test("a step line is read only when it is one of ours", () => {
  assert.deepEqual(parseRunEvent(`{"type":"start","id":1,"tool":"Prism","doing":"Sorting","input":"a.zip"}`), {
    type: "start", id: 1, tool: "Prism", doing: "Sorting", input: "a.zip",
  });
  assert.deepEqual(parseRunEvent(`{"type":"ready","title":"T","body":"B","summary":"S","extract":"E"}`), {
    type: "ready", title: "T", body: "B", summary: "S", extract: "E",
  });
  for (const bad of [
    ``,
    `not json`,
    `{"type":"start"}`,
    `{"type":"start","id":"1","tool":"Prism","doing":"d","input":"i"}`,
    `{"type":"start","id":1,"tool":"Wallet","doing":"d","input":"i"}`,
    `{"type":"done","id":1}`,
    `{"type":"ready","title":"T","body":"B"}`,
    `{"type":"failed"}`,
    `{"type":"surprise","x":1}`,
    `[1,2]`,
    `null`,
  ]) {
    assert.equal(parseRunEvent(bad), null, JSON.stringify(bad));
  }
});
