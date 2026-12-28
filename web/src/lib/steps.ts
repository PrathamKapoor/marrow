/** What a run tells the page, one JSON line at a time. */
export type Tool = "Document AI" | "Prism" | "Sarvam 105B" | "Token Factory" | "Translate" | "Bulbul" | "Saaras";

/** Where each product is called, shown when a step is opened. */
export const CALLS: Record<Tool, string> = {
  "Document AI": "/doc-ai/v1/job/parse",
  Prism: "/v2/systemone, sarvam-prism",
  "Sarvam 105B": "/v2/chat/completions, sarvam-105b",
  "Token Factory": "/v2/chat/completions, deepseekv4.1-flash-1214",
  Translate: "/translate, sarvam-translate:v1",
  Bulbul: "/text-to-speech, bulbul:v4-flash",
  Saaras: "/speech-to-text, saaras:v4",
};

export type Step = {
  id: number;
  tool: Tool;
  status: "running" | "done" | "failed";
  /** What it is doing, then what came of it. */
  words: string;
  input: string;
  output?: string;
  ms?: number;
};

export type Made = { title: string; body: string; summary: string; extract: string };
export type RunEvent =
  | { type: "start"; id: number; tool: Tool; doing: string; input: string }
  | { type: "done"; id: number; ms: number; result: string; output?: string }
  | ({ type: "ready" } & Made)
  | { type: "failed"; error: string };

/** The list of steps after one more event. */
export function advance(steps: Step[], event: RunEvent): Step[] {
  if (event.type === "start") return [...steps, { id: event.id, tool: event.tool, status: "running", words: event.doing, input: event.input }];
  if (event.type === "done") return steps.map((s) => (s.id === event.id ? { ...s, status: "done", words: event.result, output: event.output, ms: event.ms } : s));
  if (event.type === "failed") return steps.map((s) => (s.status === "running" ? { ...s, status: "failed" } : s));
  return steps;
}

export const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;
