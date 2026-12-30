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
