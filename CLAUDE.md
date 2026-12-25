# CLAUDE.md

## Hard Rule: No Commits
- **Do NOT run `git commit`, `git push`, `git tag`, or modify git history** unless explicitly instructed to do so in the current turn.
- Leave all changes uncommitted in the working tree for review.

## Project: `marrow`
- Blood package (`package.blood` + `.blood` files).
- Pinned toolchain: `blood 0.0.20` (`~/.blood/bin/blood` — do **not** update).
- Blood skill guide: `skills/blood/SKILL.md` (copied from local `anomalyco/blood` clone).

## Workflow
- Run `blood guide` for syntax/laws, `blood guide std` for typed stdlib signatures, and `blood guide list` for all topics.
- Run `blood check` and `blood test` after edits (both auto-sync disk).
- Read-only spike reference (outside this repo): `/Users/rushilshahapurkar/sarvam-spike-ref` (borrow working HTTP/JSON snippets from there without copying scratch artifacts into this repo).
- API key is provided via the `SARVAM_API_KEY` environment variable — never hardcode, log, or commit secrets.

## Standing Rules From Rushil
- **Skills:** ponytail decides how much code to write. Use superpowers for planning and debugging, and ecc only for reviews. Test core logic and the safety gate, with no 80% coverage target.

## 1. Project Overview
We are building a minimal, native macOS desktop agent for the **Sarvam Year-End Hackathon (Dec 25–30, 2026)** under **Resolution 05: Stop Procrastinating**.

- **Core concept (Pulse + First-Draft):** Procrastination is an activation-energy problem, not a to-do list problem. This agent combines:
  1. **Passive Intake (Pulse):** A quiet background watcher on local procrastination hotspots (`~/Downloads`, local Markdown task inbox, unfiled PDFs/receipts).
  2. **Active Intake (First-Draft):** A top capture bar for quick one-line prompts or dropped PDFs/screenshots.
  3. **The 80% Engine:** Instead of creating chores, the agent reads the document/context, drafts the finished work (email reply, deadline checklist, file organization plan), and routes it through a calibrated safety gate.
  4. **Two Exits:**
     - **Auto-Handled (High confidence, low risk):** Safe local chores (e.g., filing receipts, archiving clutter) execute automatically and log to a collapsible footer with one-click Undo.
     - **1-Click Review Queue (Medium risk / external):** Ready-to-go draft cards waiting for Approve (`⌘+Enter`), Edit, or Skip.
- **Design aesthetic:** Calm, minimal, keyboard-first (Linear / Raycast vibe). Single native macOS window, zero chat bubbles, zero cluttered tabs.

---

## 2. Hard Toolchain & Grounding Rules (Blood 0.0.20)
- **Language:** `anomalyco/blood` pinned to **version `0.0.20`** on Apple Silicon macOS 15+. **Never upgrade Blood mid-hackathon.**
- **Do NOT guess syntax:** This is NOT `jkindrix/blood`, Rust, or Zig. Before using any unfamiliar stdlib module, read `skills/blood/SKILL.md` (in the local Blood repo) and run:
  - `blood guide traps`
  - `blood guide effects`
  - `blood guide ownership`
  - `blood guide concurrency`
- **Security:** Always read the API key from `$SARVAM_API_KEY`. Never hardcode keys, never log keys, and never type a real key into UI screenshots.

### Verified Blood 0.0.20 Quirks (Mandatory Workarounds)
Do not repeat these failed compile cycles:
1. **Single `entry` point for system services:** Only the manifest's `entry` function can provide system services (network, window, filesystem). Route every mode/subcommand through one `main`.
2. **`catch` syntax (corrected):** one `catch` can handle several error types, as `catch { Ea { n } => .., Eb { .. } => .. }` or `Ea { .. } | Eb { .. } => ..`. Only a type followed by a name (`Ea e => ..`) is refused.
3. **Channel path:** `Channel` is not resolved by short name—always write `std.sync.Channel`.
4. **Worker isolation for TLS:** `http.Tls` cannot be shared across worker tasks. Create the TLS layer *inside* the worker's call.
5. **Channel handles in `fork`:** Channel handles cannot be moved into a `fork`. Create the sending end inside the worker.
6. **Streaming TLS package:** Streaming requires the extra `http.tls` package added and approved in `package.blood`.
7. **UI scrolling & formatting:** `pkg/ui` text regions do not auto-scroll and display raw Markdown literally. Explicitly implement scrolling, trim leading blank lines, and strip/render Markdown cleanly.

---

## 3. Sarvam API Integration (3-Product Stack)
All requests authenticate via header `api-subscription-key: $SARVAM_API_KEY`. Handle both HTTP `401` and `403` as typed `Unauthorized` errors without panicking (Sarvam returns `403` on a bad key).

### Product 1: Sarvam 105B (Planner & 80% Drafter)
- **Endpoint:** `POST https://api.sarvam.ai/v2/chat/completions`
- **Model:** `"sarvam-105b"`
- **CRITICAL — Disable reasoning for speed:** Always pass `"reasoning_effort": "none"` (NOT `null`—`null` leaves reasoning enabled and burns tokens/latency).
- **Streaming rule:** Use streaming *only* for rendering human-readable draft previews. **Do NOT use streamed tool calls** (untested in Blood 0.0.20); use fast non-streaming calls for structured JSON / tool outputs.
- **Stream truncation guard:** Treat any SSE stream that closes without `[DONE]` as a typed error, never a completed draft.
- **Output cleanup:** Trim leading newlines from responses before displaying in `pkg/ui`.

### Product 2: Sarvam Prism (Decisions API — Autonomy Gate)
- **Endpoint:** `POST https://api.sarvam.ai/v2/systemone`
- **Model:** `"sarvam-prism"` (non-streaming JSON; returns calibrated probabilities for yes/no, choice, and ordered-score questions).
- **Role:** Evaluates every prepared action with calibrated confidence & risk scores:
  - High confidence + local/reversible risk -> **Auto-Handle** (with Undo record).
  - Medium confidence or external side-effect -> **Review Queue** (human 1-click approval).
  - Low confidence / noise -> **Snooze / Ignore**.
- *Note:* Inspect exact JSON request schema from `https://docs.sarvam.ai` before implementing the struct so field names match the live `/v2/systemone` spec.

### Product 3: Sarvam Document AI (PDF & Screenshot Extraction)
- **Role:** Turns dropped or discovered PDFs, invoices, circulars, and screenshots into structured text/JSON/Markdown before handing off to Sarvam 105B.
- **Flow:** Async job pattern under `/doc-ai/v1/` (submit `parse` or `extract` job -> poll job status until `completed` / `partially_completed` / `failed` -> fetch JSON results).
- *Note:* Verify the exact multipart/upload endpoint in Sarvam's Document AI API reference (`POST /doc-ai/v1/job/...`) before coding the client.

---

## 4. Architecture & Capability Sandbox
This is our core engineering differentiator—enforce it strictly using Blood's `needs` / `provide` effect system:

- **Compile-Time Blast-Radius Isolation:**
  - **Scanner & Drafter modules** only declare `needs { FsRead, SarvamApi, Db }`. They literally cannot mutate files or trigger external actions.
  - **Executor module** is the only layer holding `needs { FsWrite, LocalExec }`, and it can only run after either (a) an explicit user Approve event or (b) a whitelisted Prism auto-pass with a logged Undo record.
- **Local State (`bsqlite`):**
  - `items`: id, source (`pulse` | `capture`), raw_input, doc_extract, draft_title, draft_body, action_type, action_payload, prism_route (`auto` | `review` | `snooze`), prism_confidence, status (`pending` | `approved` | `auto_done` | `undone` | `skipped`), created_at.
  - `undo_log`: id, item_id, op_type, src_path, dst_path, executed_at.
- **Single-Window `pkg/ui` Layout:**
  1. **Top Capture Bar:** Text input + file path/drop trigger + subtle Pulse status ("Last scan · Scan Now").
  2. **Main Review Queue (Scrollable):** Clean cards showing trigger source, Prism confidence/risk pill, trimmed draft preview, and `Approve` / `Edit` / `Skip` actions.
  3. **Collapsible Footer:** "X chores auto-handled today" -> expands to audit log with one-click Undo.

---

## 5. Development & Testing Discipline
- **Offline tests first:** Wrap every Sarvam API call and filesystem mutation behind `needs` effects so `blood test` runs 100% offline using `provide` mocks.
- **Safety proof tests:** Maintain deterministic unit tests proving that low-confidence or high-risk Prism outputs *never* reach the Executor.
- **Fail-fast rule:** Never spend more than 3 consecutive compile/fix cycles fighting a pre-alpha Blood quirk—stop, surface the exact error, and simplify.
- **Daily shippable state (Dec 25–30):** Every day must end with `blood test` green and ready for Rushil to commit to the public GitHub repo:
  - **Day 1 (Dec 25):** Repo init, `bsqlite` schema, `needs` capability split, Sarvam 105B client (`reasoning_effort: "none"` + `[DONE]` guard).
  - **Day 2 (Dec 26):** Scrollable `pkg/ui` window + Document AI integration + end-to-end First-Draft flow.
  - **Day 3 (Dec 27):** Pulse local watcher + Sarvam Prism autonomy gate + Auto-Handled Undo log.
  - **Day 4 (Dec 28):** UX polish, keyboard shortcuts, Markdown cleanup, deterministic safety tests, real dogfooding.
  - **Day 5 (Dec 29–30):** README with setup steps & architecture diagram, 60–90s demo video, final submission.
