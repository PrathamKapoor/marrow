# Marrow audit closure ledger

Contributor working ledger for the 39 audited findings. Baseline inspected at upstream
`main` = `407366964aad54075a6d1f10c5108ca81fb1c640` ("feat: port to Linux and add CI"),
two commits after the historical audit snapshot `d0b98090925502f82e73ca9d8282b3c80071801c`.

Legend — proof level: `source` (read at this commit), `repro` (failing test reproduces it),
`mock` (mock/spy replay), `actual` (ran against the real thing), `blocked` (host cannot run it),
`fixed` (upstream fixed it, verified by passing regression). A fix is CLOSED only after
reproducible verification; never inflate.

Environment at baseline: Windows 11 host (PowerShell 7, `win32`), git 2.55.0.windows.2,
Node v24.19.0, npm 12.0.2, `gh` CLI **not installed**, Blood 0.0.20 **not installable** on this
host (no official Windows archive; experimental source-build only). Native runtime evidence is
therefore `blocked` locally and covered by upstream CI (macos-latest, ubuntu-latest).

## Baseline verification (M00)

| Check | Command | Result |
| --- | --- | --- |
| Clone + remotes | `git clone`, `git remote rename origin upstream` | upstream = rushilshahapurkar-sys/marrow, default branch `main` (`git ls-remote --symref`) |
| Contribution branch | `git switch -c contrib/marrow-trust-and-actions upstream/main` | clean tree at `4073669` |
| Web install | `npm ci` (web/) | 56 packages, 0 vulnerabilities (2026-12-30) |
| Web tests | `npm test` | 14/14 pass |
| Web typecheck | `npx tsc --noEmit` | clean |
| Web build | `npm run build` | Next.js 16.5.3 production build OK (9 routes) |
| npm audit | `npm audit` | 0 known vulnerabilities (report date 2026-12-30; not proof of security) |
| Native install | `blood --version` | BLOCKED: no compiler on Windows host |
| Native tests | `blood test` / `blood check` / `bash tools/check-sandbox.sh` | BLOCKED locally; CI runs them on macOS/Linux per `.github/workflows/ci.yml` (contents: read, pinned installer) |
| Browser baseline | viewport screenshots 320–1920 | BLOCKED locally this milestone (no browser automation configured yet); scheduled in M04 |

## 39-ID closure matrix (updated after M01, 2026-12-30 23:45 IST)

Commits referenced below are on `contrib/marrow-trust-and-actions`. Web fixes are verified by the
local suite (39 tests pass, typecheck and build clean at `54a636b`); native fixes compile and run
only in CI (macOS/Linux) — proof level `source + CI-pending` until the draft PR's checks run.

| ID | Sev | Status | Evidence / commit |
| --- | --- | --- | --- |
| XLAT-01 | P0 | CLOSED (web) | `2d99b27` — budget + batched fallback; repro `translate.test.ts`: 6,000-char mispaired replay ends at 25 calls, peak 3, ceiling 50/3; exhausted budget refuses with 429 and no fabricated text. Native translate has no per-line fallback (`source`). |
| NATIVE-CRASH-SQL | P0 | OPEN | `src/db.blood:385-404` commits approval before effect; retry hits `NotPending`. M02a. |
| TLS-01 | P0 | OPEN | `package.blood` http.tls grants; M02c. |
| DATE-01 | P1 | OPEN (web) | M03b. |
| DATE-02 | P1 | OPEN (web) | M03b. |
| DATE-04 | P1 | OPEN (web) | M03b. |
| DATE-05 | P1 | OPEN (web) | M03b. |
| DATE-06 | P1 | OPEN (web) | M03b. |
| DATE-07 | P1 | OPEN (web) | M03b. |
| DOC-01 | P1 | OPEN | structured status still a text note; M03a. |
| DOC-02 | P1 | OPEN | M06c. |
| GUARD-02 | P1 | PARTIAL | `19f0d76` trusted identity (x-real-ip on Vercel, labelled local elsewhere); `ff1157b` weighted daily budget (1,200 units) + `MARROW_SHARED_LIMIT=required` fail-closed switch; a real shared store remains owner configuration → MITIGATED until wired. |
| LANG-01 | P1 | OPEN | M03c. |
| LIVE-01 | P1 | PARTIAL | gate hardening `31e2560`/`163ee34` reduces unasked moves; UI copy review in M02b. |
| LIVE-02 | P1 | OPEN | M03c. |
| NATIVE-AUTO-SYMLINK | P1 | MITIGATED-PARTIAL | resolve-then-check at `files.blood:91-111`; TOCTOU remains for M02b. |
| NATIVE-RACE-01 | P1 | OPEN | M02a. |
| NATIVE-RACE-02 | P1 | OPEN | M02b. |
| NATIVE-UNDO-IDENTITY | P1 | OPEN | M02b. |
| PRISM-01 | P1 | CLOSED (pending native CI) | web `31e2560`: sum-to-one (±0.02) + 0.2 margin, malformed distributions go to review (0.99/0.99/0.99 repro in `lib.test.ts`); native `163ee34` mirrors it with a test. |
| PRIV-01 | P1 | PARTIAL | provider error bodies still logged up to 300 chars; consent/retention docs pending. M06a. |
| REL-01 | P1 | PARTIAL | owner-dependent release work. M06b. |
| TRUNC-01 | P1 | OPEN (web) | M03a. |
| XLAT-02 | P1 | OPEN | M03c. |
| CLIENT-01 | P2 | CLOSED (web) | `bc25ca2` — `parseRunEvent` schema, actionable failure, caller AbortSignal; repro `steps.test.ts`. |
| DATE-03 | P2 | OPEN (web) | M03b. |
| GUARD-01 | P2 | CLOSED (web) | `19f0d76` — configured-origin compare (scheme+host+port), Host header untrusted; repro in `lib.test.ts`. |
| GUARD-03 | P2 | CLOSED (web) | `ed5f193` — bounded stream readers for JSON and multipart bodies; repro `body.test.ts`. |
| LIVE-03 | P2 | OPEN | M04. |
| MODEL-01 | P2 | PARTIAL | web CLOSED `1b1f6d7` (shape enum); native validates action (`drafter.blood:220-222`) but still treats any non-"list" shape as prose — native shape check pending. |
| MODEL-02 | P2 | CLOSED (pending native CI) | web `2fef9c9`; native `3d38a2c` (`require_finished` in `decode_reply`, streams unchanged, test added). |
| PDF-01 | P2 | CLOSED (web) | `4771839` — structural page count (stream-skipping scan, declared `/Count` wins), encrypted refused, uncountable PDFs bounded by size, image magic-byte sniff + 40 MP budget; repro `inspect.test.ts`. Native reads whole files offline (`source`). |
| REL-02 | P2 | OPEN | M06b. |
| REL-03 | P2 | PARTIAL | upstream CI reviewed (contents: read, pinned installer, no Windows job documented); LICENSE still absent (owner). |
| TTS-01 | P2 | CLOSED (pending native CI) | web `54a636b` (`soundWav`: chunk walk, declared sizes, playable fmt; 12-byte header repro); native `b860d59` mirrors with updated voice test. |
| TXT-01 | P2 | PARTIAL | canonical markers restored; M03c adds invariant tests. |
| UX-01 | P2 | PARTIAL | upstream labels verified; M04. |
| UX-02 | P2 | VERIFY | M04. |
| UX-03 | P2 | OPEN | M04. |

## Environment-blocked items (owner prerequisites)

- Native macOS process-kill/recovery, GUI, installer and Apple Silicon paths: need a Mac.
- Blood 0.0.20 on Windows: experimental source build only; not installed here. CI covers macOS/Linux.
- Signed/notarized release, LICENSE choice, provider spend ceiling configuration, live smoke tests,
  bilingual semantic study: maintainer/owner decisions (tracked in decisions.md).
