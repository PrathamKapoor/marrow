# Marrow audit closure ledger

Contributor working ledger for the 39 audited findings. Baseline inspected at upstream
`main` = `407366964aad54075a6d1f10c5108ca81fb1c640` ("feat: port to Linux and add CI"),
two commits after the historical audit snapshot `d0b98090925502f82e73ca9d8282b3c80071801c`.

Legend — proof level: `source` (read at this commit), `repro` (failing test reproduces it),
`mock` (mock/spy replay), `actual` (ran against the real thing), `blocked` (host cannot run it),
`fixed` (upstream fixed it, verified by passing regression). A fix is CLOSED only after
reproducible verification; never inflate.

Environment at baseline: Windows 11 host (PowerShell 7, `win32`), git 2.55.0.windows.2,
Node v24.19.0, npm 12.0.2, `gh` CLI **not installed**, Blood 0.0.20 **not installable** on this
host (no official Windows archive; experimental source-build only). Native runtime evidence is
therefore `blocked` locally and covered by upstream CI (macos-latest, ubuntu-latest).

## Baseline verification (M00)

| Check | Command | Result |
| --- | --- | --- |
| Clone + remotes | `git clone`, `git remote rename origin upstream` | upstream = rushilshahapurkar-sys/marrow, default branch `main` (`git ls-remote --symref`) |
| Contribution branch | `git switch -c contrib/marrow-trust-and-actions upstream/main` | clean tree at `4073669` |
| Web install | `npm ci` (web/) | 56 packages, 0 vulnerabilities (2026-12-30) |
| Web tests | `npm test` | 14/14 pass |
| Web typecheck | `npx tsc --noEmit` | clean |
| Web build | `npm run build` | Next.js 16.5.3 production build OK (9 routes) |
| npm audit | `npm audit` | 0 known vulnerabilities (report date 2026-12-30; not proof of security) |
| Native install | `blood --version` | BLOCKED: no compiler on Windows host |
| Native tests | `blood test` / `blood check` / `bash tools/check-sandbox.sh` | BLOCKED locally; CI runs them on macOS/Linux per `.github/workflows/ci.yml` (contents: read, pinned installer) |
| Browser baseline | viewport screenshots 320–1920 | BLOCKED locally this milestone (no browser automation configured yet); scheduled in M04 |

## 39-ID closure matrix (baseline statuses)

| ID | Sev | Status at 4073669 | Evidence (path/line at this commit) | Plan |
| --- | --- | --- | --- | --- |
| XLAT-01 | P0 | OPEN (web) | `web/src/lib/sarvam.ts:236-241` — line-count mismatch triggers one translate call per line via unbounded `Promise.all`; no budget, no retry cap, no concurrency bound | M01a |
| NATIVE-CRASH-SQL | P0 | OPEN | `src/db.blood:385-404` commits status+undo_log before effect; `src/executor.blood:47-59` effect after commit; crash between → approved+undo row, no effect; retry hits `NotPending` (db.blood:392-402) | M02a |
| TLS-01 | P0 | OPEN | `package.blood:8-18` grants `http.tls`/`tls.io`; `src/main.blood:24,47,63,73` provides `http.ClientFetch` for all native clients | M02c |
| DATE-01 | P1 | OPEN (web) | `web/src/lib/dates.ts:40-53` — only month-word dates; ISO `2027-01-31` and `05/02/2027` unparsed | M03b |
| DATE-02 | P1 | OPEN (web) | `dates.ts:47-48` keeps only the earlier day of "22 and 23 January"; enshrined at `lib.test.ts:32` | M03b |
| DATE-04 | P1 | OPEN (web) | `dates.ts:120` — draft with <2 dated items returns before document coverage check | M03b |
| DATE-05 | P1 | OPEN (web) | `dates.ts:121-131` — coverage keyed by date value; two same-day obligations collapse to one | M03b |
| DATE-06 | P1 | OPEN (web) | no unsupported-date check: draft dates never compared against source | M03b |
| DATE-07 | P1 | OPEN (web) | `dates.ts:127-131` — missed source sentences appended verbatim as `- ${sentence}` bullets (injection included) | M03b |
| DOC-01 | P1 | PARTIAL | `web/src/lib/sarvam.ts:182-183`, `src/docai.blood:163-174` — partial becomes a text note (`PARTIAL_NOTE`); no structured status through queue/refine/UI/export | M03a |
| DOC-02 | P1 | OPEN | no benchmark corpus in repo | M06c |
| GUARD-02 | P1 | OPEN (web) | `web/src/lib/guard.ts:33-38` — trusts first XFF value; in-memory counters (`guard.ts:16` comment admits shared-store need) | M01a |
| LANG-01 | P1 | OPEN (both) | `web/src/lib/text.ts:52-63`, `src/translate.blood:153-163` — Devanagari ⇒ hi-IN, documented shortcut; no detection confidence/override | M03c |
| LIVE-01 | P1 | PARTIAL | Pulse starts off (`DESIGN.md`, README); executor rechecks gate (`src/executor.blood:14-23`); consistency of UI copy vs auto behaviour to verify | M02b |
| LIVE-02 | P1 | OPEN | no semantic/entity alignment validation on translation output (both sides) | M03c |
| NATIVE-AUTO-SYMLINK | P1 | MITIGATED-PARTIAL | `src/files.blood:91-111` resolves real paths before containment check (physical, not lexical); TOCTOU between resolve and effect remains | M02b |
| NATIVE-RACE-01 | P1 | OPEN | `src/executor.blood:7-10` approves content read before CAS; `begin_approval` guards only status, not content revision | M02a |
| NATIVE-RACE-02 | P1 | OPEN | `src/files.blood:148-169` — name-based claim+rename; no no-replace handle revalidation at rename time | M02b |
| NATIVE-UNDO-IDENTITY | P1 | OPEN | `src/executor.blood:27-43` — undo replays `move_new` with no persisted identity check of the file at dst | M02b |
| PRISM-01 | P1 | PARTIAL | `src/prism.blood:70-78` + `web/src/lib/sarvam.ts:212-218` validate 0..1; no sum-to-1/distribution check, no margin/ambiguity policy | M01c |
| PRIV-01 | P1 | PARTIAL | extracts stored in `items.doc_extract` (evidence need); provider error bodies logged up to 300 chars (`sarvam.ts:43-45`); no consent/retention docs | M06a |
| REL-01 | P1 | PARTIAL | README has honest source CTA + Linux/Windows paths; no signed binary (owner-dependent) | M06b |
| TRUNC-01 | P1 | OPEN (web) | `web/src/lib/sarvam.ts:16,100` — 24 000-char silent clip (`clipped` appends `…`), no coverage metadata | M03a |
| XLAT-02 | P1 | OPEN | no numeric/entity alignment validation on translated drafts | M03c |
| CLIENT-01 | P2 | OPEN (web) | `web/src/lib/client.ts:40-56` — `JSON.parse` per line unvalidated; no terminal/sequence/malformed handling beyond throw | M01c |
| DATE-03 | P2 | OPEN (web) | `dates.ts` — no calendar validity ("31 February" accepted) | M03b |
| GUARD-01 | P2 | OPEN (web) | `guard.ts:33-35` — origin compared by `host` only; scheme not checked | M01b |
| GUARD-03 | P2 | PARTIAL | capture checks Content-Length before `formData()` (`route.ts:39`) but streams are not byte-capped; `readJson` reads full body before size check (`guard.ts:42-50`) | M01b |
| LIVE-03 | P2 | OPEN | `web/src/components/Light.tsx` — no WebGL-unavailable static fallback | M04 |
| MODEL-01 | P2 | PARTIAL | native validates action enum (`drafter.blood:220-222`); web checks only `action !== "save_draft"` (`sarvam.ts:109`), shape unvalidated | M01c |
| MODEL-02 | P2 | OPEN (both) | `web/src/lib/sarvam.ts:73` and `src/sarvam.blood:106` — missing `finish_reason` accepted (only present-and-not-stop fails) | M01c |
| PDF-01 | P2 | OPEN (web) | `web/src/app/api/capture/route.ts:18` — page count by regex on latin1 bytes; no structural parser, no pixel/size budgets | M01b |
| REL-02 | P2 | OPEN | no build provenance exposed (CLI/window/web) | M06b |
| REL-03 | P2 | PARTIAL | CI exists (mac+linux, pinned Blood, sandbox checks, no-Windows documented); LICENSE **absent** — owner decision | M06b |
| TTS-01 | P2 | OPEN (both) | `web/src/lib/sarvam.ts:277-278` and `src/bulbul.blood:60` — RIFF/WAVE magic-only; declared lengths/format not validated | M01c |
| TXT-01 | P2 | PARTIAL | `withMarkers` re-applies canonical source markers (both sides); needs regression tests for duplicate/shifted numbering | M03c |
| UX-01 | P2 | PARTIAL | "Recorded run" labels exist (`HeroRun.tsx:45`, `Sandbox.tsx:86`, `useMarrow.ts:167`); workspace samples need explicit origin labels | M04 |
| UX-02 | P2 | VERIFY | pane behaviour to assess in M04 | M04 |
| UX-03 | P2 | OPEN | no automated viewport/keyboard/reduced-motion/a11y tests | M04 |

## Environment-blocked items (owner prerequisites)

- Native macOS process-kill/recovery, GUI, installer and Apple Silicon paths: need a Mac.
- Blood 0.0.20 on Windows: experimental source build only; not installed here. CI covers macOS/Linux.
- Signed/notarized release, LICENSE choice, provider spend ceiling configuration, live smoke tests,
  bilingual semantic study: maintainer/owner decisions (tracked in decisions.md).
