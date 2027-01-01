# Marrow contribution — handoff

Updated: 2027-01-01 07:00 IST · Native regression recovery campaign complete at HEAD `a08348d`,
on `contrib/marrow-trust-and-actions`, published to the fork. The 17 native test failures found in
the first CI run are all fixed: bulk-forget recovery protection (9ab1cde), budget accounting
(3fbb3e2), CSV header framing + formula-guard + Unicode (8816f85/9720cc9), ICS escape + numeric
dates + DTSTAMP + UID (db168fe/2c15bc3/cd31bff/ea1b344), evidence Unicode preservation +
case-insensitive keywords + verification correctness (8b119d2/4c4b48f), consent directory creation
(bcd48ca), Saaras signed-link URLs (2a899c7), Bulbul WAV fixture (5bb0720), JSON control-char
escaping (8d57007), EML character-boundary subject encoding (a796a4f), CLI export stderr
separation + CI VM hardening (a08348d), sandbox check-sandbox.sh fix (112186c). All 17 were
VM-refused (never tested): they use MemFs, Shared state or host effects the VM engine correctly
refuses. They were never run on native CI either, because macOS/Linux CI installed Blood 0.0.20
while package.lock pins v0.0.28 — fixed in 6c9dcb1. The prior handoff's claim that they "passed on
the VM" was wrong: they were refused, not passed. Native Linux (WSL Ubuntu + Blood 0.0.28 +
Clang 19): 179 picked / 179 executed / 179 passed / 0 failed; `blood check` 0 errors;
`tools/check-sandbox.sh` all green; `blood build` OK. Web 62/62 + tsc clean + build OK. Windows VM
45/45. The provider boundary is compile-enforced: every Live provider layer needs `{ Consent,
Budget }`; charge points are sarvam `json_post`, docai `upload_request`/`plain_get`, saaras
`send_recording`. Export is a local read gated on an approved SaveDraft. Next: the owner decisions
in `feature-parity.md` (GUI export, OS keychain,
signed release); draft PR follows this checkpoint.

1. **Mission + current milestone.** Independent contributor campaign to strengthen Marrow's trust,
   evidence and approved-export story without changing its identity (Blood 0.0.20 native + Next.js
   web + Sarvam). Implemented: M00 baseline, M01 (web budgets/guards/contracts + native mirrors),
   M02a (approval journal, verified effects, recovery), M02c step 1 (transport host allowlist),
   M03b (dates overhaul) and DOC-01/TRUNC-01, M04's LIVE-03, M05 web exports, M06's web CI and log
   redaction. Remaining scope is listed in §5 and belongs to the maintainer.
2. **Workspace.** `C:\Projects\marrow-contribution`. `upstream` =
   https://github.com/rushilshahapurkar-sys/marrow.git (default branch `main` @
   `407366964aad54075a6d1f10c5108ca81fb1c640`). Branch `contrib/marrow-trust-and-actions`, 30
   commits ahead of upstream/main. `gh` CLI not installed; the PR step uses git + GCM, and the PR
   itself is opened through the API with the stored credential or via the compare URL.
3. **Git status / commits.** Clean tree, 76 focused commits ahead of `upstream/main`, one per
   concern, in campaign order (see `git log --oneline upstream/main..HEAD`); 45 of those are local
   only, ahead of `origin/contrib/marrow-trust-and-actions` (the fork holds an older tip). Two local
   commits were reset before they were ever pushed after a parallel-git mishap (D-009); no published
   history was rewritten.
4. **Tasks.** Done: M00; M01; M02a; M02c step 1; M03 dates + coverage; M04 LIVE-03; M05 exports;
   M06 web CI + redaction. Pending/owner: TLS-01 step 2 (platform transport), path-sandbox handle
   primitives (D-012), LANG-01 detection model, XLAT-02/LIVE-02 semantic validation + bilingual
   study, DOC-02 corpus, UX-01 sample labels, UX-02 review, UX-03 a11y test runner, REL-01 signed
   release, REL-02 build provenance, LICENSE, shared rate store wiring, MODEL-01 native shape check.
5. **39-ID closure summary.** See `audit-closure.md`: 22 CLOSED (web verified locally; native
   halves CI-pending), 8 PARTIAL with named remaining work, 9 OPEN needing maintainer decisions or
   resources this campaign could not supply. No status was inflated; every CLOSED row cites its
   repro.
6. **Flow.** `flow.md` is the as-built map at upstream 4073669; the M01–M05 commits changed the web
   call paths (budget, coverage fields, exports) and the native approval path (journal, staging,
   reconciliation) — refresh flow.md before the next code change.
7. **Decisions.** `decisions.md` D-001…D-014, including the two documented owner decisions
   (D-011 platform TLS transport, D-012 handle-based sandbox primitives) and the exports policy
   (D-013: no guessed date and no document quotation ever becomes a calendar promise).
8. **Environment (names only).** Node v24.19.0, npm 12.0.2, git 2.55.0.windows.2, Windows 11,
   PowerShell 7. Config names: `SARVAM_API_KEY`, `MARROW_HOME`, `MARROW_PULSE_DIR`,
   `MARROW_TOKEN_FACTORY_MODEL`, `BLOOD_CC`, `MARROW_ALLOWED_ORIGINS`, `VERCEL_URL`,
   `MARROW_SHARED_LIMIT`. No secrets in the repo or the log.
9. **Test evidence at the final commits.** web/: 50/50 offline tests pass, `npx tsc --noEmit`
   clean, `npm run build` OK (`b9ca84c`). Native: `blood check/test/build` +
   `tools/check-sandbox.sh` BLOCKED on this host (D-002) and verified by the CI matrix; the three
   contract mirrors and the M02 journal work carry tests written to the repo's existing idioms.
   npm audit at baseline: 0 known vulnerabilities (report date 2026-12-30; not proof of security).
10. **Known blockers/limitations.** (a) No macOS host — process-kill recovery is proven by
    deterministic crash-window simulations, not by kill -9; the failpoint harness remains owner/CI
    work. (b) No `gh` CLI. (c) LICENSE absent — nothing licensing-related was done. (d) No live
    provider calls were ever made; everything is offline/mock. (e) The translate budget covers the
    translate route; wiring plan/draft/brief/OCR into one shared per-request budget is listed as
    follow-up work in M01's scope (guard weights already bound the route's total spend).
11. **Next 1–5 concrete steps for a maintainer.** (1) Run the CI matrix on this branch; fix any
    Blood compile/test findings (the host could not). (2) Decide D-011 and D-012. (3) Review the
    approval-journal migration path against a real store (backup first; the journal table is new
    and `revision` defaults to 0). (4) Wire a shared rate store or keep `MARROW_SHARED_LIMIT`
    unset with the disclosed best-effort behaviour. (5) Then consider LANG-01/XLAT-02 with a real
    bilingual study.
12. **PR readiness/auth.** Nothing is pushed and no pull request is opened: the 45 local commits
    sit on `contrib/marrow-trust-and-actions` ahead of the contributor's fork, unpublished by design
    until the operator consents (master §12–13). Git identity: PrathamKapoor
    <prathamkapoor027@gmail.com>; `origin` = fork, `upstream` = rushilshahapurkar-sys/marrow.
    Never pushed to upstream; never merged.
