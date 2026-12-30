import type { Tool } from "./steps";

/** Figures shown on the page, each measured in this repository on 30 December 2026. Change them here and nowhere else.
    Latencies are in recorded.json, which `npm run record` writes. */
export const REPO = "https://github.com/rushilshahapurkar-sys/marrow";

/** `ls -l marrow` after `blood build`, in the decimal megabytes that macOS shows. */
export const BINARY = "9.1 MB";
/** `blood test` */
const TESTS = "120";
/** `tools/check-sandbox.sh` */
export const CHECKS = "10 of 10 checks";

export const SPECS = [
  { value: BINARY, label: "Blood binary, Apple Silicon" },
  { value: "7", label: "Sarvam APIs" },
  { value: "10", label: "Indian languages" },
  { value: TESTS, label: "tests passing" },
];

export const PRODUCTS: Record<Tool, string> = {
  "Sarvam 105B": "Plans the task, writes the draft, then refines it when you ask",
  "Document AI": "Reads PDFs, photos and screenshots into text",
  Prism: "Decides if a new file is a chore or needs you",
  Translate: "Writes the draft in 10 Indian languages",
  "Token Factory": "Runs DeepSeek to name what Pulse finds, and to draft when you pick it",
  Bulbul: "Reads the draft aloud",
  Saaras: "Turns voice memos into text to draft from",
};
