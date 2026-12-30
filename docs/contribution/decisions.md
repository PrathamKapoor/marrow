# Marrow contribution decisions log

Append-only. One entry per decision, chronological. Author label is the contributor agent
(`contrib-agent`), never a maintainer identity. Times are IST (+05:30).

---

## D-001 — Workspace, branch and remote layout (M00)
- **When:** 2026-12-30 23:10 IST
- **Context:** Campaign starts from a fresh clone; the user's authenticated identity is
  PrathamKapoor <prathamkapoor027@gmail.com> (repo-local/global git config already set to it).
- **Decision:** Clone upstream to `C:\Projects\marrow-contribution` (sibling of the brief folder
  `C:\Projects\marrow`). `upstream` = https://github.com/rushilshahapurkar-sys/marrow.git.
  Work branch `contrib/marrow-trust-and-actions` created at upstream/main
  (`407366964aad54075a6d1f10c5108ca81fb1c640`). `origin` will be added only at PR launch,
  pointing at the contributor's own fork, after verifying identity.
- **Alternatives:** working inside the brief folder (rejected: not a git repo, mixing docs and code);
  forking at start (deferred per master prompt §12: prefer delaying remote changes until validated).
- **Risks:** upstream `main` may move during the campaign; mitigated by re-fetching before the PR.
- **Rollback:** delete the worktree; nothing remote was touched.
- **Affected paths:** none in repo (environment only).

## D-002 — Native runtime evidence is environment-blocked on this host (M00)
- **When:** 2026-12-30 23:10 IST
- **Context:** Blood 0.0.20 publishes archives for macOS arm64, Linux x86-64/arm64 only. This host
  is Windows; the official Windows path is an experimental multi-stage source build (per README and
  CI comments). `blood` is not installed here.
- **Decision:** All native runtime checks (`blood check/test/build`, `tools/check-sandbox.sh`,
  process-kill/recovery tests) are recorded **BLOCKED (host)** in audit-closure.md. Native defects
  are confirmed at source level (`source` proof) and fixes will carry deterministic
  language-agnostic tests where possible plus CI coverage via the existing macOS/Linux workflow.
  Native process-kill tests stay explicitly owner-run on a Mac unless CI proves them.
- **Alternatives:** building Blood from source on Windows (rejected: unreviewed multi-stage build,
  high effort, not the repo's supported path); WSL2 Linux build (possible later for CLI-level
  verification if needed; does not prove macOS behaviour).
- **Risks:** a native fix could behave differently on macOS than its non-native test harness.
  Mitigation: keep unsafe native paths fail-closed/disabled until owner-run evidence exists, per
  master prompt §5.
- **Rollback:** n/a (documentation).
- **Affected paths:** docs only.

## D-003 — Baseline commit contains documentation only (M00)
- **When:** 2026-12-30 23:10 IST
- **Context:** M00 forbids functional edits. The first commit establishes the ledger and flow map
  so every later fix can reference IDs and be reviewed against the recorded baseline.
- **Decision:** Commit `docs/contribution/*` (audit-closure.md, decisions.md, flow.md, handoff.md)
  as the campaign's first commit. No code, dependency or CI changes.
- **Alternatives:** including test scaffolding now (deferred: M01 commit 2 adds the spy harness).
- **Risks:** none; docs-only.
- **Rollback:** revert the single commit.
- **Affected paths:** `docs/contribution/`.

## D-004 — Defect evidence re-derived at current upstream, not copied from the old audit (M00)
- **When:** 2026-12-30 23:10 IST
- **Context:** Upstream moved two commits past the audited snapshot (`a6a6c0d` removed agent
  config files; `4073669` added the Linux port and CI) and improved several findings (native Prism
  range validation, real-path containment, partial-OCR note, upstream CI, recorded-run labels).
- **Decision:** The closure matrix records each ID against the **current** commit with current
  paths/lines, marking upstream improvements PARTIAL with their remaining gap, instead of
  re-asserting stale findings. Historical counts (e.g. "3005 calls") are treated as hypotheses to
  re-reproduce locally, not as current facts.
- **Alternatives:** copying the historical matrix verbatim (rejected: would misstate fixed work).
- **Risks:** a re-derived claim may itself be wrong; each gets its own repro test before the fix.
- **Rollback:** n/a.
- **Affected paths:** `docs/contribution/audit-closure.md`.

## D-005 — Translate budget ceilings (M01)
- **When:** 2026-12-30 23:30 IST
- **Context:** XLAT-01 needs a hard regression ceiling (≤50 calls, ≤3 concurrent) while leaving
  room for the bounded batch fallback and a couple of retries on a 6,000-character draft.
- **Decision:** `TRANSLATE_BUDGET = { calls: 40, units: 60, concurrent: 3, ms: 50_000 }`. Units are
  ~1,000 input characters each; the batch path for a 6k draft ends near 25 calls / 50 units, so
  calls bind first and units absorb retries. `DEFAULT_LIMITS` (24 calls, 4,000 units, 3
  concurrent, 55 s) sizes single-purpose routes adopted later.
- **Alternatives:** 24 units (too tight — the batch path exhausted it mid-draft, surfacing 429s on
  valid input); per-visitor only (rejected: amplification is per operation, not per visitor).
- **Risks:** a pathological draft with very many short lines could still hit the budget mid-way;
  that is the intended fail-closed behaviour (429, no fabricated translation, user retries).
- **Rollback:** revert `74d803d`/`2d99b27`.
- **Affected paths:** `web/src/lib/budget.ts`, `web/src/lib/sarvam.ts`.

## D-006 — Origin allowlist and visitor identity (M01)
- **When:** 2026-12-30 23:35 IST
- **Context:** GUARD-01/02. The old check compared Origin's host to the request's own Host header
  and trusted the first XFF value.
- **Decision:** Origins must match `VERCEL_URL` (platform-set) or `MARROW_ALLOWED_ORIGINS`
  exactly (scheme+host+port). With neither set, only localhost origins are accepted — local dev.
  The visitor key is `x-real-ip` when running on Vercel (`VERCEL` set), else one labelled
  `"local"` bucket away from a deployment.
- **Alternatives:** same-host-with-proto compare (rejected: Host is client-controlled); XFF with
  Vercel-only trust (rejected: XFF on Vercel is a chain whose first hop is the platform, and the
  platform already provides x-real-ip).
- **Risks:** a custom deployment domain must be listed in `MARROW_ALLOWED_ORIGINS` or it gets 403 —
  documented in web/.env.example follow-up (M06b runbook).
- **Rollback:** revert `19f0d76`.
- **Affected paths:** `web/src/lib/guard.ts`, `web/src/lib/lib.test.ts`.

## D-007 — Weighted daily budget and the shared-store seam (M01)
- **When:** 2026-12-30 23:40 IST
- **Context:** GUARD-02: per-instance counters cannot cap a multi-instance bill, and no new paid
  service may be added without owner permission.
- **Decision:** Routes carry weights (capture 5, refine 2, translate 2, pulse 1, speak 1) spending
  a 1,200-unit daily budget; the store is a one-method seam with a per-process memory
  implementation that says it is not shared; `MARROW_SHARED_LIMIT=required` makes guard refuse
  paid calls with 503 until a real shared store is wired (owner work, documented in the runbook).
- **Alternatives:** wiring Upstash/Vercel KV now (rejected: mandatory new paid dependency without
  owner consent); Vercel WAF only (documented in research notes: per-region counters are not a
  global budget).
- **Risks:** the preview on multi-instance Vercel remains best-effort until the owner wires a
  store — disclosed in the PR, not hidden.
- **Rollback:** revert `ff1157b`.
- **Affected paths:** `web/src/lib/guard.ts`.

## D-008 — PDF page-count policy when pages are uncountable (M01)
- **When:** 2026-12-30 23:45 IST
- **Context:** Structural counting cannot see pages packed into compressed object streams; the
  old regex silently reported zero for them.
- **Decision:** Report `null` rather than invent a count. An uncountable PDF is accepted only up
  to 2 MB (a few scanned pages); larger ones are refused with an honest message. Encrypted PDFs
  are refused. Images are accepted by magic bytes with a declared-pixel budget of 40 MP.
- **Alternatives:** a full PDF parser library (rejected: dependency churn for one check);
  rejecting all compressed-object-stream PDFs (rejected: most modern PDFs would fail).
- **Risks:** a malicious ≤2 MB PDF with hundreds of object-stream pages passes the page limit —
  bounded by the 4 MB upload cap and Document AI's own limits; noted as residual risk.
- **Rollback:** revert `4771839`.
- **Affected paths:** `web/src/lib/inspect.ts`, `web/src/app/api/capture/route.ts`.

## D-009 — A mislabelled local commit was reset before it was ever pushed (M01)
- **When:** 2026-12-30 23:40 IST
- **Context:** Two parallel `git commit` calls raced on the index lock; one landed with the
  sarvam changes under the prism commit message.
- **Decision:** `git reset --soft HEAD~1` (local only, nothing had been pushed), unstage, and
  re-commit the three native mirrors individually (`163ee34`, `3d38a2c`, `b860d59`). No published
  history was rewritten; the mistake is recorded here rather than hidden.
- **Lesson:** native-file commits run strictly sequentially on this machine.
- **Rollback:** n/a.
- **Affected paths:** git history only.

## D-010 — Native mirrors are verified by CI, not by this host (M01)
- **When:** 2026-12-30 23:45 IST
- **Context:** Blood 0.0.20 cannot run on this Windows host (D-002), but PRISM-01, MODEL-02 and
  TTS-01 have native halves.
- **Decision:** Native mirrors are written in the smallest possible change, mirroring existing
  test idioms, and marked `source + CI-pending` in the ledger. If CI fails on the draft PR, the
  failure is reported honestly and fixed before the PR is marked ready.
- **Alternatives:** skipping native mirrors (rejected: half-fixed contracts lie about the app);
  building Blood from source on Windows (rejected in D-002).
- **Rollback:** revert the three commits.
- **Affected paths:** `src/prism.blood`, `src/sarvam.blood`, `src/bulbul.blood` + their tests.

## D-011 — TLS-01: host allowlist now, platform transport is an owner decision (M02)
- **When:** 2026-12-31 00:05 IST
- **Context:** The audit flags Blood's pre-alpha `http.tls`/`tls.io` transport as unreviewed.
  Replacing it means an FFI bridge to the platform TLS stack (URLSession/SecureTransport on
  macOS), new native dependencies and different signed packaging — changes beyond an independent
  contribution's safe scope, and this host cannot compile or test any of it.
- **Decision:** Step 1 (done, `1d968c3`): every provider request is checked against the one
  allowed https host at the three shared request builders, so a mistyped or injected URL fails
  before it is sent. Step 2 (owner decision, recorded not implemented): move all native traffic to
  the platform's TLS stack or an equivalent audited dependency. Until then the PR discloses that
  transport TLS rests on the compiler's `http.tls` package. No insecure workaround was added.
- **Alternatives:** gating all live network features off (rejected: removes the app's core value
  without a maintainer decision); vendoring a TLS library (rejected: new native dependency without
  consent).
- **Rollback:** revert `1d968c3`.
- **Affected paths:** `src/sarvam.blood`, `src/docai.blood`, `src/saaras.blood`.

## D-012 — Path sandbox TOCTOU is documented, not pretended away (M02)
- **When:** 2026-12-31 00:05 IST
- **Context:** NATIVE-AUTO-SYMLINK and NATIVE-RACE-02: paths are resolved and containment-checked
  before effects, but the claim-then-rename window remains because Blood 0.0.20 exposes no
  handle-based filesystem primitives (no openat/renameat2, no O_NOFOLLOW handles).
- **Decision:** Keep the existing physical-path checks and claim-then-rename (already prevents
  overwrite), add identity re-verification at effect time for moves (`make_move`) and undo
  (`e2b7383`), and record the residual rename-window TOCTOU as an owner decision: either expose
  handle-based primitives in Blood's std, or accept the narrow window with the claim as the guard.
  No lexical-only "fix" was added to look closed.
- **Alternatives:** per-effect re-resolution (already present); refusing all moves (rejected:
  removes the product's purpose).
- **Rollback:** n/a.
- **Affected paths:** `src/files.blood`, `src/executor.blood`, docs.

## D-013 — A calendar entry is a promise: exports only from certain readings (M05)
- **When:** 2026-12-31 00:25 IST
- **Context:** The .ics export could turn an ambiguous date (01/02/2027), a guessed reading, or a
  quoted sentence from the document into a calendar event — a wrong reminder the visitor never
  chose.
- **Decision:** Only dated action lines whose date is `clear` become events; quotations under
  "Also in the document" and the "Dates to check" section never do; CSV and JSON follow the same
  rule and keep the document's own words in a separate field; the mailto draft is cut on a word
  boundary and sized for percent-encoding. Reminders are off by default everywhere.
- **Alternatives:** including guessed dates with a flag (rejected for calendars: a silent wrong
  reminder is worse than a missing one; the CSV/JSON leave them out too for consistency).
- **Rollback:** revert `ed8af15`.
- **Affected paths:** `web/src/lib/exports.ts`, `web/src/components/Pane.tsx`.

## D-014 — Campaign scope ends where a maintainer's must begin (final)
- **When:** 2026-12-31 00:35 IST
- **Context:** The campaign's remaining items — platform TLS transport, handle-based sandbox
  primitives, LANG-01 detection, XLAT-02/LIVE-02 semantic validation with a real bilingual study,
  the DOC-02 corpus, signed releases, build provenance, LICENSE, a shared rate store, and UX-03's
  a11y test runner — each need either a maintainer's decision, a resource this campaign lacks (a
  Mac, real documents, browser automation), or dependency/packaging changes beyond an independent
  contribution's safe scope.
- **Decision:** Record them as named remaining work in the ledger and handoff rather than
  half-implementing them; every one cites what blocks it. The draft PR states this scope honestly.
- **Alternatives:** stub implementations to inflate the ledger (rejected: fabricated closure).
- **Rollback:** n/a.
- **Affected paths:** docs.

## D-015 — Compiler migration to Blood 0.0.28, verified natively on Windows (A1)
- **When:** 2026-12-31 01:00 IST
- **Context:** The pinned 0.0.20 ships no Windows compiler. Official releases carry a Windows
  x86_64 archive from v0.0.25 on; v0.0.28 (2026-12-30) is the latest and cross-platform TLS via
  `tls.awslc` (AWS-LC, TLS 1.3).
- **Decision:** Migrate: official archive SHA-256-verified against the release's SHA256SUMS.txt;
  clang 23.1.7 obtained by non-elevated administrative extract of the official MSI into a user
  directory (no PATH/registry/admin changes); `blood check` 0 errors on the full source; VM-engine
  tests 28/28; `tools/check-sandbox.sh` 10/10 on Windows. Migration changes: `Grant.source`,
  `bsqlite` `.Random` capability, `tls`+`tls.awslc` deps, `let mut` removal, `ui.app.Size` rename,
  explicit `?` on `FsWrite.has_file`, `reconcile` fails clause, capability needs on the CLI/UI and
  test provides. `blood rewrite` itself is Linux/macOS-only, so the migration was applied by hand
  against compiler errors and verified by check.
- **Alternatives:** staying on 0.0.20 (no Windows path at all); pinning 0.0.25-0.0.27 (older,
  still unaudited TLS, same migration surface, no gain).
- **Risks:** 0.0.28 is pre-alpha; the app's own emit on Windows is blocked by the upstream asm-scan
  limitation (D-016), so Windows runtime verification stays CI/owner work.
- **Rollback:** revert the migration commit; package.lock pins 0.0.20 again.
- **Affected paths:** `package.blood`, `package.lock`, 14 `src/*.blood` files, `tools/check-sandbox.sh`.

## D-016 — Upstream Blood limitation: `__asm__` scan refuses Windows desktop C on MSVC (A1)
- **When:** 2026-12-31 01:00 IST
- **Context:** `blood build`/native `blood test` refuse every TU that reaches `ui.desktop`'s
  `win/desktop_win.c` on Windows: "inline assembly keyword `__asm__` is not allowed on MSVC x86
  targets". The file itself is asm-free; clang's own bundled `ia32intrin.h` (via `<windows.h>` ->
  `<intrin.h>`) contains GCC-style `__asm__` for `hreset`/`pconfig`/`enclu`, and Blood's emission
  scan rejects the preprocessed TU. Verified: the same clang compiles the TU directly (exit 0);
  Linux uses `desktop_stub.c`, which is why upstream's own Linux CI is unaffected.
- **Decision:** Document as an upstream blocker with the exact reproduction (compiler version,
  file, preprocessed lines); do not work around it by switching to an unsupported MinGW target or
  patching the content-addressed store. A1's native verification therefore rides `blood check`,
  the VM engine, the sandbox script and the Ubuntu/macOS CI matrix. Report upstream as the
  maintainer's action.
- **Alternatives:** MinGW target (unsupported by Blood's documented Windows path); store patching
  (breaks content addressing; unreviewable).
- **Rollback:** n/a.
- **Affected paths:** docs only.
