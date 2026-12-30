# Marrow contribution — handoff

Updated: 2026-12-30 23:10 IST · after M00 baseline (commit pending at time of writing)

1. **Mission + current milestone.** Independent contributor campaign to strengthen Marrow's trust,
   evidence and approved-export story without changing its identity (Blood 0.0.20 native + Next.js
   web + Sarvam). Current milestone: **M00 complete after the baseline-docs commit; M01 (web
   request budget + provider contract hardening) next.**
2. **Workspace.** `C:\Projects\marrow-contribution`. `upstream` =
   https://github.com/rushilshahapurkar-sys/marrow.git (default branch `main`). Branch
   `contrib/marrow-trust-and-actions` at upstream/main `407366964aad54075a6d1f10c5108ca81fb1c640`.
   No fork/origin yet (added at PR launch, see master §12). `gh` CLI **not installed** on this
   machine — PR will be pushed with git + created via API/compare URL, or `gh` must be installed.
3. **Git status / commits.** Clean tree before the baseline-docs commit; that commit is the first
   campaign commit (`docs(contrib): establish baseline and closure ledger`). Upstream history has
   11 commits by the author; nothing rewritten.
4. **Tasks.** M00 done (clone, inspection, web baseline green, 39-ID re-derivation). In progress:
   none. Pending: M01a/b/c → M02 (native journal/sandbox/transport; native runtime blocked here —
   see §10) → M03 (facts/dates/translation) → M04 (UX/a11y) → M05 (.ics, Markdown/JSON/CSV,
   email draft) → M06 (privacy/CI/provenance/corpus) → final gates → draft PR.
5. **39-ID closure summary.** See `audit-closure.md`. At baseline: 0 CLOSED; upstream already
   PARTIAL on DOC-01, PRISM-01, NATIVE-AUTO-SYMLINK, MODEL-01, GUARD-03, LIVE-01, REL-01/03,
   TXT-01, UX-01; everything else OPEN with current path/line evidence. P0 gates: XLAT-01,
   NATIVE-CRASH-SQL, TLS-01.
6. **Flow.** `flow.md` holds the as-built web + native call map at this commit.
7. **Decisions.** `decisions.md` D-001…D-004 (workspace layout, native-blocked policy, docs-first
   commit, re-derived evidence).
8. **Environment (names only).** Node v24.19.0, npm 12.0.2, git 2.55.0.windows.2, Windows 11 host,
   PowerShell 7. Config names: `SARVAM_API_KEY` (web .env, server-only), `MARROW_HOME`,
   `MARROW_PULSE_DIR`, `MARROW_TOKEN_FACTORY_MODEL`, `BLOOD_CC` (Linux CI). No secrets in repo.
9. **Test evidence.** web/: `npm ci` OK (56 pkgs, 0 vulns), `npm test` 14/14 pass, `npx tsc
   --noEmit` clean, `npm run build` OK (Next 16.5.3, 9 routes). Native: `blood check/test/build`,
   `bash tools/check-sandbox.sh` **BLOCKED (host)** — no Blood compiler on Windows; upstream CI
   runs them on macOS/Linux.
10. **Known blockers/limitations.** (a) No macOS host: native kill/race/transport tests stay
    owner-run or CI-run; keep unsafe native paths fail-closed. (b) No `gh`: PR step needs install
    or manual commands. (c) LICENSE absent: no license work without owner decision. (d) Live
    provider tests: not run; everything offline/mock per master §1.
11. **Next 1–5 concrete steps.** (1) Commit baseline docs. (2) M01 commit 2: add deterministic
    upstream spy + translate fixtures (`test(web)`). (3) M01 commit 3: fix translate budget/
    batching/concurrency (XLAT-01) with hard ≤50-call regression. (4) Then GUARD-01/02/03 commits.
    (5) Re-run web suite after each commit.
12. **PR readiness/auth.** Not ready. Auth state: git identity = PrathamKapoor
    <prathamkapoor027@gmail.com> (verified); GitHub credentials available via Git Credential
    Manager for push when the fork exists; draft PR creation after all applicable gates per
    master §12–13. Never push to upstream; never merge.
