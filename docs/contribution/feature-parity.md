# Marrow feature parity — F01–F14 (Windows focus)

Reconciled 2027-01-01 for the continuous completion campaign. Legend: ✅ implemented and
verified · ◐ partial (named gap) · ✖ missing · ? compile-claimed only, runtime unverified.
Proof kinds: `tracked` (verified from the committed build), `scratch` (verified through the
local vendored-desktop vehicle, not a distribution path), `VM` (Blood's VM engine), `CI`
(GitHub Actions), `mock`, `ARTIFACT-PARSE` (external parser accepted actual serialized
bytes), `NATIVE-LINUX` (actual native runtime on WSL Ubuntu + Blood 0.0.28 + clang-19).

| ID | Web | Windows native | Linux native | macOS native | Proof | Remaining gap |
| --- | --- | --- | --- | --- | --- | --- |
| F01 capture | ✅ limits, coverage data, consent gate | ✅ CLI capture; GUI capture | ✅ same | ✅ same | tracked + scratch | GUI capture unexercised on Windows (no packaged build) |
| F02 extraction & source | ✅ source-review with amounts, references, uncertainty; provenance in JSON export | ✅ `marrow review <id>` CLI source review: amounts, references, dates, paragraph positions, honest uncertainty | ✅ same | ✅ same | tracked (web) + NATIVE-LINUX 240/240 | GUI review (D-016-blocked) |
| F03 fact verification | ✅ dates (calendar), per-sentence coverage, verbatim amounts, identifiers | ✅ date certainty via shared corpus; amounts/identifiers verbatim; evidence model with segment linkage | ✅ same | ✅ same | tracked (web) + NATIVE-LINUX 240/240 + ARTIFACT-PARSE | Currency qualifiers, entity matching beyond keyword |
| F04 draft/refine | ✅ | ✅ plan enum; revision CAS | ✅ | ✅ | scratch native runtime | |
| F05 review/approval | ✅ approval locks item; source review shows amounts, references; web JSON carries provenance | ✅ journal, idempotent approve, race-safe domain errors, stale prevention, snapshot binding | ✅ | ✅ | scratch native runtime + NATIVE-LINUX | Journal states in GUI (D-016-blocked) |
| F06 translation/TTS/STT | ✅ | ◐ unverified runtime | ◐ | ◐ | — | Needs packaged build + controlled fixtures |
| F07 file actions/Pulse | ✅-as-simulation (labeled) | ✅ review-default, no-delete, junction refused, identity undo | ✅ | ✅ | scratch native runtime | Pulse opt-in copy review; UNC/cloud paths |
| F08 calendar | ✅ .ics (no reminders, clear dates only) | ✅ `ics.blood` serializer + tests, `marrow export <id> ics`; 75-octet folding, action-keyed UID | ✅ same | ✅ same | tracked (web) + NATIVE-LINUX + ARTIFACT-PARSE | GUI export (D-016-blocked) |
| F09 checklist/data | ✅ md/csv/json (+ provenance in JSON) | ✅ `md/csv/json.blood` + tests, `marrow export <id> md\|csv\|json`; JSON carries provenance with model, source presence, per-claim support counts | ✅ same | ✅ same | tracked (web) + NATIVE-LINUX + ARTIFACT-PARSE | GUI export (D-016-blocked) |
| F10 email | ✅ mailto + .eml; clipboard button pending | ✅ `eml.blood` RFC 5322 draft: base64 body, RFC 2047 subject, injection-proof, `marrow export <id> eml`; tests parse it back | ✅ same | ✅ same | tracked (web) + NATIVE-LINUX + ARTIFACT-PARSE | Clipboard button; GUI export (D-016-blocked) |
| F11 privacy | ✅ consent + revocation (fail closed), deletion, honest disclosure of what is sent and what stays local, provenance in export | ✅ consent gate compile-enforced at the provider boundary + `marrow agree\|revoke\|forget all`; agree discloses what leaves/stays and what revoking cannot undo; budget charged per attempted request (tested); transport allowlist tested | ✅ same | ✅ same | tracked (web) + NATIVE-LINUX 240/240 | GUI consent toggle (D-016-blocked); OS keychain (D-021) |
| F12 UX & a11y | ◐ WebGL fallback; deep QA pending | ? GUI unexercised on Windows | ? | ✅-ish | — | DPI, keyboard, high-contrast verification (§9) |
| F13 reliability | ✅ budgets/guards; shared corpus (12 invented documents, human-reviewed expected values) | ✅ journal/recovery verified; 240 native tests; sandbox + build pass; independent parser verification of all 5 export formats | ✅ CI green | ✅ CI green | NATIVE-LINUX + CI + ARTIFACT-PARSE | kill -9 failpoints on packaged build |
| F14 provenance | ✅ provenance.ts + JSON field with model, source, checks | ✅ `marrow version`: app/platform/arch, export schema, capabilities; JSON export carries model, source presence, per-claim support counts | ✅ same | ✅ same | NATIVE-LINUX + ARTIFACT-PARSE | Build-time manifest/commit (D-019); package manifest (§12) |

## What changed in this campaign

- **F02/F03** moved from ◐ to ✅ on native: `marrow review <id>` now shows what the source
  supports about each action — amounts verified verbatim, references checked, dates certain
  only, paragraph positions real — offline and without consent. The evidence scanner no longer
  reads prose fragments as references (`nough`, `ide`, `form to`), and an extract with no blank
  lines is split by line so coverage means something.
- **F08/F09/F10** moved from ◐ to ✅ on native with `ARTIFACT-PARSE` proof: every export format
  is generated through the actual CLI and parsed by Python's stdlib independently.
- **F11** strengthened: `marrow agree` now discloses what leaves the device, what stays, and what
  revoking cannot undo. Budget accounting is tested: each retried request is charged once, and a
  refused one sends nothing. The transport host allowlist is tested.
- **F13** strengthened: a shared trust corpus of 12 invented documents with human-reviewed
  expected values checks the date reader on both implementations. Native suite is 240 tests.
- **F14** moved from ✖ to ✅ on native: `marrow version` reports the build honestly, and the
  JSON export carries provenance with the model, source presence and per-claim support counts.

## Windows-specific implementation gaps

- **Reproducible build: BLOCKED on upstream Blood** (D-016). The dependency-C source-trust scan
  refuses registry `ui.desktop` on Windows/MSVC. No newer release (0.0.28 is latest), no
  documented exemption. Scratch-only vendored builds are NOT release candidates.
- This host also lacks Clang and the Windows SDK, so `blood test` (native) and `blood build`
  cannot run on Windows here. `blood check` and `blood test --engine vm` do run; the full native
  suite is verified on Linux (WSL Ubuntu).
- Runtime verification of the real app exists only through the scratch vehicle: store migration,
  crash-recovery reconcile, approve/undo with identity, concurrent race, skip.
- Not yet verified on Windows: GUI startup, DPI, file dialogs, audio playback, TLS live calls.

## CI evidence

| Run | SHA | Result |
|---|---|---|
| 53151275330 | `9002c1f` | all four jobs executed and passed: web, ubuntu, macOS, Windows |
| 53149227543 | `8b7b08c` | web, ubuntu, Windows passed; macOS cancelled (runner not provisioned) |
| 53107681426 | `c2889e6` | all four jobs passed |

A macOS job that reports `cancelled` with zero steps is a provisioning timeout, not a code
failure, and is not counted as a macOS result either way.

## Owner decisions

- LICENSE; upstream Blood report publication; vendoring vs upstream-fix wait; signing; shared rate
  store; bilingual study; OS-keychain layer for `Secrets` (D-021); build-time manifest identity
  (D-019).
