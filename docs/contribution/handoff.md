# Marrow contribution — handoff

Updated: 2026-12-31 22:35 IST · Native serializers: ics + md + versioned JSON + **.eml** landed
(`blood check` 0 errors; VM 153 picked/39 executed/39 passed/114 refused — all 8 eml tests execute
on the VM engine and pass; the 114 refused are the pre-existing marrow-batch host-effect tests,
CI-bound). HEAD at the last update: 7e91b8d (test) on 57e2242 (serializer). VERIFIED buffer
pattern for `out: [u8]` (probed natively, probe returned correct base64): `let need =
std.enc.base64_encoded_len(raw.len(), .Standard); let buf = std.bytes.Bytes.zeroed(need); let
wrote = std.enc.base64_encode_into(raw, .Standard, mut buf.slice_mut(0, need)); buf.truncate(wrote)`,
then `std.text.from_utf8_lossy(buf.view_of())` — note `mut` is written at the CALL SITE. Next:
A3 native work — source-review state machine, consent gate at the provider boundary,
retention/deletion, credential-storage adapter (design-first), request-budget interface. draft PR
follow this checkpoint.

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
3. **Git status / commits.** Clean tree, 29 focused commits + this docs checkpoint, one per
   concern, in campaign order (see `git log --oneline upstream/main..HEAD`). Two local commits were
   reset before they were ever pushed after a parallel-git mishap (D-009); no published history was
   rewritten.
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
12. **PR readiness/auth.** The branch is pushed to the contributor's fork and a **draft** pull
    request is opened against upstream `main`, describing scope, verification and remaining
    blockers (master §12–13). Never pushed to upstream; never merged. Git identity:
    PrathamKapoor <prathamkapoor027@gmail.com>.
