# Marrow feature parity — F01–F14 (Windows focus)

Reconciled 2026-12-31 for A3. Legend: ✅ implemented and verified · ◐ partial (named gap) ·
✖ missing · ? compile-claimed only, runtime unverified. Proof kinds: `tracked` (verified from the
committed build), `scratch` (verified through the local vendored-desktop vehicle, not a
distribution path), `VM` (Blood's VM engine), `CI` (GitHub Actions), `mock`.

| ID | Web | Windows native | Linux native | macOS native | Proof | Remaining gap |
| --- | --- | --- | --- | --- | --- | --- |
| F01 capture | ✅ limits, coverage data, consent gate | ✅ CLI capture; GUI capture | ✅ same | ✅ same | tracked + scratch | GUI capture unexercised on Windows (no packaged build) |
| F02 extraction & source | ✅ source-review disclosure, coverage notes | ✖ no source view in CLI; GUI pending | ✖ | ✖ | tracked (web) | Native source-review UI (A3 §4) |
| F03 fact verification | ✅ dates (calendar), per-sentence coverage, verbatim amounts, identifiers | ◐ date_order only | ◐ | ◐ | tracked (web) | Native verification parity; currency qualifiers, entities |
| F04 draft/refine | ✅ | ✅ plan enum; revision CAS | ✅ | ✅ | scratch native runtime | |
| F05 review/approval | ◐ approval locks item; no side-by-side | ✅ journal, idempotent approve, race-safe domain errors, stale prevention | ✅ | ✅ | scratch native runtime | Web side-by-side layout; journal states in GUI |
| F06 translation/TTS/STT | ✅ | ◐ unverified runtime | ◐ | ◐ | — | Needs packaged build + controlled fixtures |
| F07 file actions/Pulse | ✅-as-simulation (labeled) | ✅ review-default, no-delete, junction refused, identity undo | ✅ | ✅ | scratch native runtime | Pulse opt-in copy review; UNC/cloud paths |
| F08 calendar | ✅ .ics (no reminders, clear dates only) | ✖ | ✖ | ✖ | tracked (web) | Native export (A3 §5) |
| F09 checklist/data | ✅ md/csv/json (+ provenance in JSON) | ✖ | ✖ | ✖ | tracked (web) | Native export; CSV guard already in shared semantics |
| F10 email | ◐ mailto + .eml; clipboard button pending | ✖ | ✖ | ✖ | tracked (web) | Clipboard button; native .eml |
| F11 privacy | ✅ consent + revocation (fail closed), deletion, honest retention note | ✖ consent/deletion commands pending; env-only key | ◐ env-only | ◐ env-only | tracked (web) | `marrow forget`, consent gate in CLI, OS keychain (A3 §6) |
| F12 UX & a11y | ◐ WebGL fallback; deep QA pending | ? GUI unexercised on Windows | ? | ✅-ish | — | DPI, keyboard, high-contrast verification (§9) |
| F13 reliability | ◐ budgets/guards; corpus ✖ | ◐ journal/recovery verified (scratch) | ✅ CI-pending | ✅ CI-pending | scratch + VM | kill -9 failpoints on packaged build |
| F14 provenance | ✅ provenance.ts + JSON field | ✖ no `marrow version` yet | ✖ | ✖ | tracked (web) | Native version command; package manifest (§12) |

## Windows-specific implementation gaps (A3 §3, §7)

- **Reproducible build: BLOCKED on upstream Blood** (D-016). The dependency-C source-trust scan
  (asm keyword + include-escape) refuses registry `ui.desktop` on Windows/MSVC; identical C builds
  as root/workspace C. No newer release (0.0.28 is latest), no documented exemption, no official
  stub for Windows. Scratch-only vendored builds are NOT release candidates. Options for the
  maintainer: upstream fix (report ready), vendoring decision, or waiting.
- Runtime verification of the real app exists only through the scratch vehicle (17/17 + junction
  refusal): store migration, crash-recovery reconcile, approve/undo with identity, concurrent race
  (one winner, no duplicate effect), skip.
- Paths: MARROW_HOME is the data dir and must stay inside the user profile for move approval to
  apply (containment is home-relative by design); default placement follows the OS convention.
- Not yet verified on Windows: GUI startup, DPI, file dialogs, audio playback, TLS live calls.

## Verification limitations

- Windows CI job (check + VM tests) exists on the branch but has not run (no authorized push since
  A1; the published run 52820304783 covered the older tip: web green, native setup gap since fixed).
- Native GUI, audio and TLS runtime evidence requires the packaged build, which is blocked (above).
- VM-engine tests cover logic only (host-effect tests are refused by design); Linux/macOS CI runs
  the full native suite via the desktop stub.

## Owner decisions

- LICENSE; upstream Blood report publication; vendoring vs upstream-fix wait; signing; shared rate
  store; bilingual study.
