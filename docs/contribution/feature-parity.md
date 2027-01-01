# Marrow feature parity — F01–F14 (Windows focus)

Reconciled 2026-12-31 for A3. Legend: ✅ implemented and verified · ◐ partial (named gap) ·
✖ missing · ? compile-claimed only, runtime unverified. Proof kinds: `tracked` (verified from the
committed build), `scratch` (verified through the local vendored-desktop vehicle, not a
distribution path), `VM` (Blood's VM engine), `CI` (GitHub Actions), `mock`.

| ID | Web | Windows native | Linux native | macOS native | Proof | Remaining gap |
| --- | --- | --- | --- | --- | --- | --- |
| F01 capture | ✅ limits, coverage data, consent gate | ✅ CLI capture; GUI capture | ✅ same | ✅ same | tracked + scratch | GUI capture unexercised on Windows (no packaged build) |
| F02 extraction & source | ✅ source-review disclosure, coverage notes | ◐ evidence model in `src/evidence.blood` (segments, supported/unverified, amounts, identifiers); no CLI display | ✖ | ✖ | tracked (web) + VM | Evidence display in CLI or GUI (A3; GUI D-016-blocked) |
| F03 fact verification | ✅ dates (calendar), per-sentence coverage, verbatim amounts, identifiers | ◐ date_order only | ◐ | ◐ | tracked (web) | Native verification parity; currency qualifiers, entities |
| F04 draft/refine | ✅ | ✅ plan enum; revision CAS | ✅ | ✅ | scratch native runtime | |
| F05 review/approval | ◐ approval locks item; no side-by-side | ✅ journal, idempotent approve, race-safe domain errors, stale prevention | ✅ | ✅ | scratch native runtime | Web side-by-side layout; journal states in GUI |
| F06 translation/TTS/STT | ✅ | ◐ unverified runtime | ◐ | ◐ | — | Needs packaged build + controlled fixtures |
| F07 file actions/Pulse | ✅-as-simulation (labeled) | ✅ review-default, no-delete, junction refused, identity undo | ✅ | ✅ | scratch native runtime | Pulse opt-in copy review; UNC/cloud paths |
| F08 calendar | ✅ .ics (no reminders, clear dates only) | ◐ `ics.blood` serializer + tests, reached by `marrow export <id> ics`; no GUI | ✖ | ✖ | tracked (web) + VM | GUI export (D-016-blocked) |
| F09 checklist/data | ✅ md/csv/json (+ provenance in JSON) | ◐ `md/csv/json.blood` + tests, reached by `marrow export <id> md\|csv\|json`; no GUI | ✖ | ✖ | tracked (web) | GUI export (D-016-blocked) |
| F10 email | ◐ mailto + .eml; clipboard button pending | ◐ `eml.blood` RFC 5322 draft: base64 body, RFC 2047 subject, injection-proof, reached by `marrow export <id> eml`; tests parse it back; no GUI | ✖ | ✖ | tracked (web) + VM | Clipboard button; GUI export (D-016-blocked) |
| F11 privacy | ✅ consent + revocation (fail closed), deletion, honest retention note | ◐ consent gate compile-enforced at the provider boundary + `marrow agree|revoke|forget all`; env-only key via the `Secrets` adapter | ◐ env-only | ◐ env-only | tracked (web) + VM/CI | GUI consent toggle (D-016-blocked); OS keychain |
| F12 UX & a11y | ◐ WebGL fallback; deep QA pending | ? GUI unexercised on Windows | ? | ✅-ish | — | DPI, keyboard, high-contrast verification (§9) |
| F13 reliability | ◐ budgets/guards; corpus ✖ | ◐ journal/recovery verified (scratch); 17 native tests fail on macOS/Linux CI (VM passes them — VM does not faithfully simulate shared-state mutations) | ✅ CI now runs | ✅ CI now runs | scratch + VM + CI | Fix 17 native test failures; kill -9 failpoints on packaged build |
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
  the full native suite via the desktop stub. At the tip the VM run is 172 picked / 45 executed /
  45 passed / 0 failed / 127 refused — the executed set includes the pure consent-decode,
  budget-weighting, export gate/selection (`export_words`), eml and segment tests; the refused set
  is the whole marrow host-effect batch plus the export routing test that calls the date-reading
  serializers, CI-bound. CI run 53091933122 (commit `6c9dcb1`) after the 0.0.28 version alignment:
  Web ✓, Windows VM ✓, macOS/Linux native 155 passed / 17 failed — the 17 are tests that the VM
  engine passes but native does not, because the VM does not faithfully simulate shared-state
  mutations (mutex decrements in `FixedBudget`) or platform-sensitive string/date arithmetic; they
  need a macOS/Linux native development environment to fix and verify locally.

## Owner decisions

- LICENSE; upstream Blood report publication; vendoring vs upstream-fix wait; signing; shared rate
  store; bilingual study; OS-keychain layer for `Secrets` (D-021).
