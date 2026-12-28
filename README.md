# marrow

A minimal native macOS agent built in [Blood](https://github.com/anomalyco/blood) (`0.0.20`) for the **Sarvam Year-End Hackathon (Dec 25–30, 2026 — Resolution 05: Stop Procrastinating)**.

Procrastination is an activation-energy problem, not a to-do list problem. `marrow` takes a dreaded task, does the first 80% (drafts the Markdown reply/document or plans a safe local file move), and holds it in a local review queue until you approve or skip it—logging an undo record before anything touches disk.

## Sarvam AI Products Used (7 Live Integrations)

| # | Sarvam product | Endpoint | Model | Source | What it does in Marrow |
| --- | --- | --- | --- | --- | --- |
| 1 | **Sarvam 105B** | `POST https://api.sarvam.ai/v2/chat/completions` | `sarvam-105b` | [`src/sarvam.blood`](src/sarvam.blood) | Plans the task as JSON, then streams the finished draft |
| 2 | **Document AI** | `POST https://api.sarvam.ai/doc-ai/v1/job/parse` | None in the request | [`src/docai.blood`](src/docai.blood) | Reads PDFs, photos and screenshots into text to draft from |
| 3 | **Sarvam Prism** | `POST https://api.sarvam.ai/v2/systemone` | `sarvam-prism` | [`src/prism.blood`](src/prism.blood) | Decides whether a new file is a chore, needs review or can be left |
| 4 | **Mayura / Sarvam Translate** | `POST https://api.sarvam.ai/translate` | `sarvam-translate:v1` | [`src/translate.blood`](src/translate.blood) | Translates the open draft into 10 Indian languages |
| 5 | **Token Factory** | `POST https://api.sarvam.ai/v2/chat/completions` | `deepseekv4.1-flash-1214` | [`src/token_factory.blood`](src/token_factory.blood) | Writes Pulse's titles and summaries, and drafts when the window is set to `DeepSeek` |
| 6 | **Bulbul** (text to speech) | `POST https://api.sarvam.ai/text-to-speech` | `bulbul:v4-flash` | [`src/bulbul.blood`](src/bulbul.blood) | Reads the open draft aloud: `Listen` in the window, `marrow speak` in the shell |
| 7 | **Saaras** (speech to text) | `POST https://api.sarvam.ai/speech-to-text`, and `/speech-to-text/job/v1` over 30 seconds | `saaras:v4` | [`src/saaras.blood`](src/saaras.blood) | Turns voice memos (`.wav`, `.mp3`, `.m4a`) into text to draft from, in Capture and Pulse |

## 10 Indian Languages Supported

**Sarvam Translate** writes the open draft in each of these, and **Bulbul** reads it aloud in the same language, both inside the native window. English (`en-IN`) works too.

| # | Language | Code | Sarvam Translate | Bulbul text to speech |
| --- | --- | --- | --- | --- |
| 1 | Hindi (हिन्दी) | `hi-IN` | Yes | Yes |
| 2 | Marathi (मराठी) | `mr-IN` | Yes | Yes |
| 3 | Tamil (தமிழ்) | `ta-IN` | Yes | Yes |
| 4 | Telugu (తెలుగు) | `te-IN` | Yes | Yes |
| 5 | Kannada (ಕನ್ನಡ) | `kn-IN` | Yes | Yes |
| 6 | Malayalam (മലയാളം) | `ml-IN` | Yes | Yes |
| 7 | Bengali (বাংলা) | `bn-IN` | Yes | Yes |
| 8 | Gujarati (ગુજરાતી) | `gu-IN` | Yes | Yes |
| 9 | Punjabi (ਪੰਜਾਬੀ) | `pa-IN` | Yes | Yes |
| 10 | Odia (ଓଡ଼ିଆ) | `od-IN` | Yes | Yes |

## Architecture & Compile-Time Sandbox

`marrow` uses Blood's `needs` / `provide` effect system so the compiler enforces blast-radius isolation:

- **Drafter (`src/drafter.blood`)** declares only `needs { FsRead, SarvamApi, TokenFactory, DocAi, Saaras, Db }`. It cannot write, move, or delete files.
- **Executor (`src/executor.blood`)** is the only module that calls `FsWrite`. The window and the CLI can only reach it through `approve`, `run_auto` and `undo`. `run_auto` carries out a Pulse file move without asking, and checks again that Prism was at least 90% sure and that the file stays inside the watched folder. Everything else needs explicit approval. The executor logs an `undo_log` row atomically before changing disk, refuses overwrites, and blocks symlink escapes or writes outside allowed folders.
- **Local Store (`src/db.blood`)** persists `items` and `undo_log` in SQLite (`bsqlite`), defaulting to `~/Library/Application Support/Marrow/marrow.db` (override with `MARROW_HOME`).
- **Sarvam Document AI Client (`src/docai.blood`)** uploads a PDF or image to `POST https://api.sarvam.ai/doc-ai/v1/job/parse`, polls the job with a fixed limit, and stores the text in `items.doc_extract`. Files come only from visible folders in your home folder, and a symbolic link is never followed out of them.
- **Sarvam 105B Client (`src/sarvam.blood`)** calls `POST https://api.sarvam.ai/v2/chat/completions` with `"reasoning_effort": "none"`, typed `401`/`403` `Unauthorized` handling, non-streaming JSON schema planning, and streaming draft previews guarded by a strict `[DONE]` check.
- **Pulse (`src/pulse.blood`)** watches one visible folder in your home folder for new files. Like the drafter it can't change files: it queues work for the executor.
- **Sarvam Prism Client (`src/prism.blood`)** asks `POST https://api.sarvam.ai/v2/systemone` (`sarvam-prism`) whether a file is a chore, needs review or can be left, and holds the gate that decides. It sees the file name, kind, size and, for text files, the first 2,000 characters.
- **Sarvam Translate Client (`src/translate.blood`)** calls `POST https://api.sarvam.ai/translate` (`sarvam-translate:v1`) in chunks of at most 2,000 characters. Odia's code is `od-IN`.
- **Sarvam Token Factory Client (`src/token_factory.blood`)** uses the same chat endpoint with a serverless model, `deepseekv4.1-flash-1214` unless `MARROW_TOKEN_FACTORY_MODEL` names another. It writes Pulse's titles and summaries, and drafts when the window is set to `DeepSeek`.
- **Sarvam Bulbul Client (`src/bulbul.blood`)** sends a draft in pieces of at most 800 characters, well under the API's limit of 2,500, with a voice made for each language. It holds the network and nothing else.
- **Player (`src/playback.blood`)** plays what Bulbul returns through macOS `afplay`. It is the only file that starts a program. It writes one sound file, `playback.wav` in Marrow's own data folder, and removes it after each piece.
- **Sarvam Saaras Client (`src/saaras.blood`)** transcribes a recording and detects its language. Up to 30 seconds is one call, and a longer one goes through Saaras's batch job. It can't write files either.
- **Window (`src/ui.blood`)** runs every Sarvam call in worker tasks, so it never freezes while drafting. [DESIGN.md](DESIGN.md) covers how it looks and behaves.

## Requirements

- Apple Silicon Mac running macOS 15+
- `blood` pinned at **v0.0.20**
- A Sarvam API key exported as `SARVAM_API_KEY` (only needed for `capture`, `pulse` and the window's drafting, Pulse, translation and `Listen`, and for `speak`; tests run fully offline)

## Usage

Build the binary:

```sh
blood build
```

Open the window. Start it from a shell that has the key:

```sh
export SARVAM_API_KEY="your-key"
./marrow ui
```

Type a task, add a PDF, an image or a voice memo with `Attach…` if there is one, and press Return. `⌘↵` approves the open draft, `⌘D` dismisses it, `⌘↑` and `⌘↓` move through the queue, `⌘N` starts a new task. The Activity tab lists what was written or dismissed, with the path, and can undo a file move.

- **Pulse** starts off. Its toggle watches `~/Downloads`, or the folder in `MARROW_PULSE_DIR`, until you close the window.
- **Refine** changes the open draft from a short instruction, such as "shorten this", before you approve it.
- **Model** switches drafting and refining between Sarvam 105B and the Token Factory model.
- **EN HI MR TA TE KN ML BN GU PA OR** translates the open draft. `Approve` writes the language on screen.
- **Listen** reads the open draft aloud in the language on screen. It turns into `Stop` while it plays.
- **Voice memos** (`.wav`, `.mp3`, `.m4a`) work wherever a PDF does. One that lands in the Pulse folder is transcribed, drafted and queued for review.

Or use the CLI on the same queue:

```sh
# Plan and stream a draft into the review queue
./marrow capture "write a polite follow-up to the landlord about the leaking tap"

# Read a PDF or image first, then draft from what it says
./marrow capture --file ~/Downloads/bill.pdf "extract the due date and draft a payment reminder"

# Transcribe a voice memo first, then draft from what it says
./marrow capture --file ~/Downloads/memo.m4a "turn this into a checklist"

# Read a draft aloud, as it is shown or in another language
./marrow speak 1
./marrow speak 1 --lang hi-IN

# Plan a local file move (stays queued until approved)
./marrow capture "move ~/Downloads/receipt.pdf to ~/Documents/Bills/"

# Inspect the queue
./marrow list

# Carry out or dismiss a queued item
./marrow approve 1
./marrow skip 2

# Watch a folder: sort sure chores, queue the rest
./marrow pulse --dir ~/Downloads

# Put a moved file back
./marrow undo 3
```

Approved drafts are saved under `$MARROW_HOME/drafts/` (or `~/Library/Application Support/Marrow/drafts/`).

## Testing

All tests run 100% offline using Blood `provide` mocks (`MemFs`, `Clock.Fixed`, `SarvamMock`, `SarvamRejects`, `DocAiMock`, `PrismMock`, `TranslateEcho`, `TokenFactoryMock`, `BulbulMock`, `SaarasMock`, `PlayerMock`, a stubbed `http.Client`):

```sh
blood test
```

Verify that the compiler rejects any attempt to grant `FsWrite` or `std.sys.Fs` inside the drafter, Pulse or a Sarvam client, tried on Bulbul and Saaras with exactly what each one holds. It also checks that only the executor calls `FsWrite` and only the player starts a program:

```sh
bash tools/check-sandbox.sh
```

## Project Layout

```text
DESIGN.md                How the window looks and behaves
package.blood            Manifest (entry: marrow.main; bsqlite, http, http.tls, md, ui, ui.app)
src/
  main.blood             Single entry point wiring host services per command
  cli.blood              Command parser and capture/speak/pulse/list/approve/skip/undo runners
  drafter.blood          Sandboxed planner + drafter (no FsWrite)
  pulse.blood            Folder watcher: triage, then queue (no FsWrite)
  date_order.blood       Sorts dated lists and restores dates the draft lost
  executor.blood         Approval executor with transactional undo logging (FsWrite, Db)
  files.blood            FsRead / FsWrite capabilities and path/symlink guards
  db.blood               bsqlite schema and typed CRUD helpers
  sarvam.blood           Sarvam 105B non-streaming JSON + guarded SSE client
  prism.blood            Sarvam Prism client and the autonomy gate
  translate.blood        Sarvam Translate client, languages and chunking
  token_factory.blood    Sarvam Token Factory client and quick titles
  docai.blood            Sarvam Document AI client: upload, poll, extract text
  bulbul.blood           Sarvam Bulbul client: voices, pieces, spoken audio
  saaras.blood           Sarvam Saaras client: transcription, batch jobs over 30 seconds
  playback.blood         Plays spoken drafts through afplay, and stops them
  theme.blood            Design tokens
  prose.blood            Markdown to plain lines for the window
  ui_state.blood         Window state and updates
  ui.blood               Window, status strip and the workers
  ui_rail.blood          New task, Queue and Activity lists, and the toggles
  ui_pane.blood          Open draft, Refine field and approval bar
  errors.blood           Closed AppError enum
  *_tests.blood          Offline unit and integration tests
tools/
  check-sandbox.sh       Compile-failure proof for drafter, Pulse and client isolation
```

## Hackathon Status

- **Day 1 (Done):** Headless CLI vertical slice, `bsqlite` queue + `undo_log`, hardened Sarvam 105B client, compile-time `needs` sandbox, offline test suite, Sarvam Document AI extraction through `capture --file`, and the native `pkg/ui` macOS window.
- **Day 2 (Done):** Pulse folder watcher with the Sarvam Prism gate and Undo, Sarvam Translate in ten Indian languages, and Sarvam Token Factory for quick titles and fast drafting.
- **Day 3 (Done):** Sarvam Bulbul reads drafts aloud in English and ten Indian languages, and Sarvam Saaras turns voice memos into drafts in Capture and Pulse.
- **Days 4–5:** Safety-gate proof tests, and demo.
