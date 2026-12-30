# Marrow contribution — handoff

Updated: 2026-12-30 23:50 IST · M00 done, M01 done (web + native mirrors), M02 not started

1. **Mission + current milestone.** Independent contributor campaign to strengthen Marrow's trust,
   evidence and approved-export story without changing its identity (Blood 0.0.20 native + Next.js
   web + Sarvam). Current milestone: **M01 complete; M02 (native journal, path sandbox, trusted
   transport) is next**, then M03 (evidence-first facts/dates/translation), M04 (UX), M05
   (exports), M06 (privacy/CI/provenance/corpus), final gates, draft PR.
2. **Workspace.** `C:\Projects\marrow-contribution`. `upstream` =
   https://github.com/rushilshahapurkar-sys/marrow.git (default branch `main` @
   `407366964aad54075a6d1f10c5108ca81fb1c640`). Branch `contrib/marrow-trust-and-actions`, 15
   commits ahead of upstream/main. No fork/origin yet (added at PR launch, master §12). `gh` CLI
   **not installed** on this machine — push with git + GCM; PR via API/compare URL or install gh.
3. **Git status / commits.** Clean tree. Ordered commits: `ecbbaf3` docs baseline → `5d5037a`
   test(web) spy+fixtures → `74d803d` feat(lib) budget → `2d99b27` fix(translate) XLAT-01 →
   `19f0d76` fix(guard) origin/identity → `ed5f193` fix(guard) bounded bytes → `ff1157b` feat(guard)
   weighted quotas → `4771839` fix(capture) PDF/image → `cec7854` fix(capture) audio containers →
   `31e2560` fix(prism) web → `1b1f6d7` fix(model) plan enum → `2fef9c9` fix(model) stop marker →
   `bc25ca2` fix(client) stream schema → `54a636b` fix(audio) WAV web → `163ee34` fix(prism)
   native → `3d38a2c` fix(model) native → `b860d59` fix(audio) native. (See git log for the
   current authoritative list.)
4. **Tasks.** Done: M00; M01a/b/c web; native mirrors of PRISM-01/MODEL-02/TTS-01. Pending: M02a
   (approval journal + recovery, NATIVE-CRASH-SQL/RACE-01), M02b (path sandbox, undo identity,
   Pulse policy LIVE-01), M02c (TLS-01 transport), M03 (DOC-01, TRUNC-01, DATE-01..07, LANG-01,
   XLAT-02, LIVE-02, TXT-01), M04 (LIVE-03, UX-01/02/03), M05 (exports), M06 (PRIV-01, REL-01/02,
   DOC-02, CI web job), final gates + PR.
5. **39-ID closure summary.** See `audit-closure.md`. CLOSED: XLAT-01, GUARD-01, GUARD-03,
   CLIENT-01, PDF-01 (web); PRISM-01, MODEL-02, TTS-01 (web + native mirrors, native CI-pending).
   PARTIAL: GUARD-02 (shared store owner config), MODEL-01 (native shape pending), NATIVE-AUTO-
   SYMLINK (TOCTOU remains), LIVE-01, PRIV-01, REL-01/03, TXT-01, UX-01. P0 gates open:
   NATIVE-CRASH-SQL, TLS-01.
6. **Flow.** `flow.md` = as-built map at upstream 4073669 (needs M02/M03 refresh after those
   changes land).
7. **Decisions.** `decisions.md` D-001…D-010, including budget ceilings (D-005), origin/identity
   (D-006), shared-store seam (D-007), PDF uncountable policy (D-008), the reset-before-push
   incident (D-009), and native-CI-only verification (D-010).
8. **Environment (names only).** Node v24.19.0, npm 12.0.2, git 2.55.0.windows.2, Windows 11,
   PowerShell 7. Config names: `SARVAM_API_KEY`, `MARROW_HOME`, `MARROW_PULSE_DIR`,
   `MARROW_TOKEN_FACTORY_MODEL`, `BLOOD_CC` (CI), `MARROW_ALLOWED_ORIGINS`, `VERCEL_URL`,
   `MARROW_SHARED_LIMIT`. No secrets in repo or logs.
9. **Test evidence.** web/: 39/39 tests pass, `npx tsc --noEmit` clean, `npm run build` OK
   (at `54a636b`). Native: BLOCKED on host (D-002); upstream CI runs blood check/test/build +
   sandbox on macOS/Linux; the three native mirror commits have tests and are CI-verified only at
   PR time.
10. **Known blockers/limitations.** (a) No macOS host — native kill/race/transport tests remain
    owner-run or CI-run. (b) No `gh` — PR step needs install or manual commands. (c) LICENSE
    absent — owner decision, no license work until then. (d) Live provider tests never run;
    everything offline/mock. (e) The web capture route's per-operation budget wiring beyond
    translate is pending (plan/draft/brief/OCR share no budget yet — next web commit).
11. **Next 1–5 concrete steps.** (1) M02a: versioned journal schema in `src/db.blood` +
    migration tests; (2) revision CAS in `begin_approval` + executor snapshot (NATIVE-RACE-01);
    (3) reconcile-on-startup for the crash window (NATIVE-CRASH-SQL); (4) web: wire capture route
    calls into one budget (finish M01a scope); (5) then M02b path sandbox.
12. **PR readiness/auth.** Not ready. Git identity verified (PrathamKapoor
    <prathamkapoor027@gmail.com>). Draft PR only after remaining gates per master §12–13; never
    push to upstream; never merge.
