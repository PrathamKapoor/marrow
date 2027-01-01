# Marrow contribution — continuous completion register

Updated: 2027-01-01 · Branch `contrib/marrow-trust-and-actions` · Contributor fork
`PrathamKapoor/marrow`. This file is the durable work queue for the continuous campaign: what is
done, what proof it has, what is blocked and on what, and the exact next action. It supplements,
and never replaces, `audit-closure.md`, `feature-parity.md`, `decisions.md` and `handoff.md`.

Status vocabulary: `TODO` · `ACTIVE` · `IMPLEMENTED-UNVERIFIED` · `VERIFIED-<proof>` ·
`BLOCKED-ENVIRONMENT` · `BLOCKED-MAINTAINER-DECISION` · `NOT-APPLICABLE` · `DONE`.

Proof levels: `SOURCE-REVIEW` · `CHECK` · `VM` · `NATIVE-LINUX` · `NATIVE-MACOS` ·
`NATIVE-WINDOWS` · `CI-EXACT` · `MOCK` · `SCRATCH` · `GUI-MANUAL` · `GUI-AUTOMATED` ·
`ARTIFACT-PARSE` · `RELEASE-QUALIFIED`.

## Toolchain on this host

| Piece | Where | Version |
|---|---|---|
| Blood | Windows `%LOCALAPPDATA%\kilo-tools\blood028\bin` | 0.0.28 (#905363dd) |
| Blood | WSL Ubuntu `/root/.blood/bin` | 0.0.28 |
| clang-19 | WSL Ubuntu `/usr/bin/clang-19` | used as `BLOOD_CC` |
| Clang on Windows | **absent** | native Windows emission and native Windows tests unavailable here |
| node / npm | Windows | v24.19.0 / 12.0.2 |
| gh CLI | **absent** | CI is inspected through git + the API, not `gh run` |

Windows native work therefore splits: `blood check` and `blood test --engine vm` run on Windows;
the full native suite runs in WSL. A green WSL run is `NATIVE-LINUX` and is never reported as
Windows evidence.

## Queue

| ID | Task | Status | Proof | Commit |
|---|---|---|---|---|
| EV-01 | Evidence scanner read prose as references (`nough`, `ide`, `form to`) and amounts swallowed a clause comma | DONE | NATIVE-LINUX 212/212; web 67/67; tsc | `e435119` |
| EV-02 | An extract with no blank lines collapsed to one segment, so coverage meant nothing | DONE | NATIVE-LINUX; web; hand-checked on seeded PDF | `e435119` |
| UX-02a | `marrow review <id>`: CLI source review, offline and without consent | DONE | NATIVE-LINUX 217/217; exercised on seeded store | `8b7b08c` |
| W07 | `marrow version`: app/platform/build identity, capabilities, offline | DONE | NATIVE-LINUX 217/217; run by hand with and without a key | `c6d3fe6` |
| PROV-01 | Provenance in the JSON export: model, source presence, per-claim support counts | DONE | NATIVE-LINUX 223/223; artifact parsed by Python `json` | `9002c1f` |
| §9.1 | Shared fixture corpus with human-reviewed expected values (12 invented documents) | DONE | NATIVE-LINUX 240/240 | `f1db8b2` |
| W06a | Consent disclosure: what is sent, what stays, what revoking cannot undo | DONE | NATIVE-LINUX 235/235; run by hand | `279bf75` |
| D-011 | Transport host allowlist tested; bad key never echoed | DONE | NATIVE-LINUX 238/238 | `7428a26` |
| W06b | Budget accounting: each retried request charged once, refused one sends nothing | DONE | NATIVE-LINUX 240/240 | `79301bb` |
| §9.1b | Independent parser verification of all 5 export formats through CLI | DONE | ARTIFACT-PARSE (Python stdlib) | `1095f6b` |
| W05b | Web source-review shows amounts, references; JSON export carries provenance | DONE | web 67/67; tsc; build | `3ebc952` |
| W01 | Bulk forgetting refuses unreadable recovery state; one transaction | DONE | NATIVE-LINUX 212/212 (was `292d3b8`) | `292d3b8` |
| W02 | Approval binds the snapshot its export reproduces | DONE | NATIVE-LINUX (was `3d1a7d7`) | `3d1a7d7` |
| W03 | Date certainty explicit; no guessed civil date in any export | DONE | NATIVE-LINUX (was `c54c5b9`) | `c54c5b9` |
| W04a | ICS folds to 75 octets, UIDs keyed by action | DONE | NATIVE-LINUX (was `3026917`) | `3026917` |
| W04b | Export distinguishes "nothing to carry" from "cannot export" | DONE | NATIVE-LINUX (was `ddc17ab`) | `ddc17ab` |
| W09 | Native GUI review/export/settings wiring | BLOCKED-MAINTAINER-DECISION D-016 | source-reviewed only | — |
| W08 | Windows native emission and packaging | BLOCKED-ENVIRONMENT (no Clang/SDK here) + D-016 | check + VM only | — |
| L01 | Linux native build/test/sandbox/smoke | ACTIVE (runs throughout as the shared-core proof) | NATIVE-LINUX | — |
| A5 | Product localization | NOT-APPLICABLE until G-FEATURES | — | — |

## Windows gate

`WINDOWS-PARTIAL`. `blood check` and the VM suite run on Windows; the full native suite, native
emission and packaging do not, for two independent reasons: D-016 (the upstream emission scan
refuses the registry desktop package on MSVC targets) and this host having no Clang or Windows SDK
installed. Linux runs the full suite, which is shared-core evidence and not Windows evidence.

## Linux gate

Proceeding. Full suite, build and sandbox pass natively in WSL. Desktop GUI parity stays
`DESKTOP-BLOCKED` until a supported Linux desktop backend exists upstream.

## Next action

Implement `marrow version` (W07): app version, platform and architecture, build identity,
export schema version and which capabilities are actually available, offline and without opening
the store — with the truth stated as "unknown" where the build does not know.
## CI evidence

| Run | SHA | Result |
|---|---|---|
| 53151275330 | `9002c1f` | all four jobs executed and passed: web 10 steps, ubuntu 13, macOS 13, Windows 8 |
| 53149227543 | `8b7b08c` | web, ubuntu and Windows passed; macOS cancelled with **0 steps** (runner never provisioned, not a code failure) |
| 53107681426 | `c2889e6` | all four jobs passed |

A macOS job that reports `cancelled` with zero steps is a provisioning timeout, and is not counted
as a macOS result either way.

## Next action

Harden the provider boundary next (W06): consent and budget are compile-enforced, but retention and
revocation limits, and the fail-closed path when consent storage itself fails, still need proof on
the real store. Then re-read the remaining feature rows in `feature-parity.md` and close only what
has actual evidence.
