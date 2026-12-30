# Draft pull request text

Target: `rushilshahapurkar-sys/marrow` `main` ← `PrathamKapoor/marrow` `contrib/marrow-trust-and-actions`
(mark as **Draft**). Title:

## Trust, evidence and approved-export hardening: 22 of the audited findings closed, rest scoped with reasons

An independent contribution from an audit of Marrow (39 findings, 3 P0). It keeps the architecture,
design identity and product voice untouched: no new dependencies in web or native, no prompt
changes, no product decisions made for you. Every fix is its own commit with a focused offline
test where one is possible, and `docs/contribution/` carries the decision log, the as-built flow
map, the closure ledger and a restartable handoff.

**What is fixed (each row cites its commit and repro in `docs/contribution/audit-closure.md`):**

- **XLAT-01 (P0, web):** the translate line-count fallback made one upstream call per line — a
  6,000-character draft historically reached 3,005 calls. Every translate call now rides a
  per-operation budget (40 calls, 60 weighted units, ≤3 in flight, 50 s), long passages are redone
  in bounded blocks, retries honour Retry-After within the remaining deadline, and a spent budget
  refuses with 429 instead of fabricating a translation. The same replay now ends at 25 calls.
- **NATIVE-CRASH-SQL (P0) + NATIVE-RACE-01:** approvals now write a journal row (operation,
  content hash and size, item revision) in the same transaction that marks the item approved; the
  effect is staged, published claim-then-rename, hashed and only then marked applied; a crash
  anywhere in that window is settled by `marrow list` or the next `approve`, and a refinement
  between read and approve now fails with `Stale` instead of writing words the approver no longer
  sees.
- **TLS-01 (P0, step 1):** every native provider request must be https on api.sarvam.ai, checked at
  the three shared request builders. Step 2 (platform TLS transport) is recorded as an owner
  decision in D-011 — not silently skipped, not silently hacked.
- **Input validation (web):** PDF page counts from structure with encrypted files refused and
  uncountable ones bounded (PDF-01); recordings must declare a real container and a ≤30 s length
  before upload; streamed request bodies are hard-capped even when Content-Length lies (GUARD-03);
  origins must match a configured deployment origin exactly, so a spoofed Host no longer admits a
  cross-site caller (GUARD-01); requests carry weights against a daily shared budget with an
  explicit fail-closed switch until a real shared store is wired (GUARD-02).
- **Provider contracts (both sides):** malformed Prism verdicts never move files (PRISM-01), plan
  shapes are enum-checked (MODEL-01, web), a missing `finish_reason` is an unfinished draft
  (MODEL-02), stream steps are schema-validated (CLIENT-01), and a Bulbul reply must be a whole
  WAVE file (TTS-01).
- **Dates and evidence (web):** ISO and day-first numeric dates parse with calendar validation,
  ambiguous forms are marked rather than guessed, both chores of "22 and 23 January" survive, one
  dated obligation is still checked against the document, coverage is per sentence so same-day
  chores stay apart, draft dates the document never names are flagged, and missed document
  sentences come back as quotations, never as instructions (DATE-01…07).
- **Reading coverage as data:** Document AI's partial flag and the 24,000-character clip reach the
  queue as data, and the page says plainly what was and wasn't read (DOC-01, TRUNC-01).
- **Approved exports (web):** calendar (.ics, all-day, no reminders, no guessed dates), CSV, JSON
  and a mailto: draft (M05).
- **LIVE-03, PRIV-01 (step 1), REL-03 (step 2):** a WebGL fallback keeps the page working without a
  GPU program; provider error bodies no longer reach the log whole; CI now also runs the web suite.

**Verification.** Web: 50/50 offline tests (no network, no secrets), `tsc --noEmit` clean,
production build clean on Node 24/Windows and in the new CI job. Native: `blood check/test/build`
and `tools/check-sandbox.sh` could not run on this Windows host (Blood 0.0.20 has no Windows
archive); the native changes carry tests in the repo's existing style and need your CI matrix to
confirm — that is stated here rather than hidden. No live provider call was made at any point.

**Not done on purpose (each with its reason in the ledger):** platform TLS transport and
handle-based sandbox primitives (owner decisions D-011/D-012), LANG-01 detection and
XLAT-02/LIVE-02 semantic alignment (need a real bilingual study), DOC-02 benchmark corpus,
UX-01/02/03 follow-ups, REL-01/REL-02, LICENSE, and the shared rate store. `git log
--oneline upstream/main..HEAD` shows every commit separately; nothing is squashed.

---

Commands the account owner runs (from `C:\Projects`):

```sh
# 1. Create the fork on GitHub as PrathamKapoor (github.com/rushilshahapurkar-sys/marrow → Fork).
# 2. Push the branch:
cd marrow-contribution
git remote add origin https://github.com/PrathamKapoor/marrow.git
git push -u origin contrib/marrow-trust-and-actions
# 3. Open the draft PR (no gh CLI installed):
#    https://github.com/rushilshahapurkar-sys/marrow/compare/main...PrathamKapoor:marrow:contrib/marrow-trust-and-actions?expand=1&draft=true
#    and paste this file as the description. Or with gh once installed:
#    gh pr create --repo rushilshahapurkar-sys/marrow --draft ^
#      --base main --head PrathamKapoor:contrib/marrow-trust-and-actions ^
#      --title "Trust, evidence and approved-export hardening" --body-file docs/contribution/pull-request.md
```
