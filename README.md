![Marrow](assets/banner.png)

# marrow

**Live preview:** [marrow-rushil.vercel.app](https://marrow-rushil.vercel.app) · **Demo video:** [71 seconds, with sound](assets/marrow-demo.mp4) · **Launch video:** [17 seconds, with sound](assets/marrow-launch.mp4)

A minimal native macOS agent built in [Blood](https://github.com/anomalyco/blood) (`0.0.20`) for the **Sarvam Year-End Hackathon (Dec 25–30, 2026, Resolution 05: Stop Procrastinating)**.

Procrastination is an activation-energy problem, not a to-do list problem. `marrow` takes a dreaded task and does the first 80%: it drafts the reply or document, or plans a local file move. The result waits in a review queue until you approve or dismiss it. The one exception is Pulse, which is off until you turn it on: it files chores it is at least 90% sure about, and each of those moves can be undone.

![A checklist Marrow drafted from a circular, waiting for approval](assets/draft.webp)

## What it does

- **Capture:** type a task, or use `Attach…` to pick a PDF, photo or voice memo in Finder. Marrow reads it and drafts the first 80%.
- **Refine in place:** there is no chat thread. Type "shorter" or "more formal" and the open draft changes where it is.
- **10 Indian languages, read aloud:** switch the draft's language, then press `Listen`.
- **Approve or undo:** the approval bar shows the exact file Marrow will write. Drafts are saved only when you approve, and file moves can be undone in Activity.
- **Pulse:** when it is on, it watches a folder, sorts the obvious chores and queues the rest.
- **Quick Start card:** the `?` in the bottom right corner shows the four steps and the shortcuts.

![A new task in the Mac app, in front of the crimson and bone light](assets/new-task.webp)

## Try it in a minute

You need an Apple Silicon Mac with macOS 15 or later and Blood `0.0.20`. For other systems, see [Running on Linux & Windows](#running-on-linux--windows). The sample queue needs no API key.

```sh
blood build
bash examples/seed-demo.sh
MARROW_HOME="$HOME/Marrow Demo" ./marrow ui
```

[`examples/seed-demo.sh`](examples/seed-demo.sh) makes a separate queue in `~/Marrow Demo`, so it never touches drafts you already have. It holds three items: a checklist from a [sample circular](examples/society-circular.txt), a bill reminder that is already in Hindi too, and a file move. Approve the move, then undo it in Activity.

Drafting, refining, other languages and `Listen` call Sarvam, so they need `SARVAM_API_KEY`.

Check the claims below:

```sh
blood test                    # 120 tests, all offline
bash tools/check-sandbox.sh   # 10 checks that only the executor can write drafts or move files
```

## Live preview in the browser

[`web/`](web) is the landing page with a working copy of the workspace, for anyone without a Mac. It calls the same seven Sarvam products from its own server, so the key never reaches the browser.

- A **4-step tour** opens on the first visit: capture, refine, languages and voice, approve. `Tour` in the top bar replays it, and `Skip` or `Esc` closes it.
- Start from the samples, or bring your own file of up to 4 MB, or record a voice memo.
- A browser can't write to your disk, so an approved draft is a `.md` download. Sorted files are only shown as moved.
- Requests are limited for each visitor.

To run it yourself (Node 24):

```sh
cd web
npm install
export SARVAM_API_KEY="your-key"
npm run dev
```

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
- **Player (`src/playback.blood`)** plays what Bulbul returns through macOS `afplay`, or a Linux or Windows player. It writes one sound file, `playback.wav` in Marrow's own data folder, and removes it after each piece.
- **Platform (`src/platform.blood`)** holds what differs between macOS, Linux and Windows: data folders, path rules, players, shortcut labels and the Linux file picker. It and the player are the only files that start a program, and it can't write files.
- **Sarvam Saaras Client (`src/saaras.blood`)** transcribes a recording and detects its language. Up to 30 seconds is one call, and a longer one goes through Saaras's batch job. It can't write files either.
- **Window (`src/ui.blood`)** runs every Sarvam call in worker tasks, so it never freezes while drafting. [DESIGN.md](DESIGN.md) covers how it looks and behaves.

## Requirements

- Apple Silicon Mac running macOS 15+ ([Linux and Windows](#running-on-linux--windows) differ)
- `blood` pinned at **v0.0.20**
- A Sarvam API key exported as `SARVAM_API_KEY` (only needed for `capture`, `pulse` and the window's drafting, Pulse, translation and `Listen`, and for `speak`; tests run fully offline)

## Running on Linux & Windows

The Mac app is the one we use and test by hand. Marrow's own code compiles for Linux (`x86_64`, `arm64`) and Windows (`x86_64`), but it hasn't been linked or run on a real machine there yet. [CI](.github/workflows/ci.yml) builds and tests macOS and Linux on each push.

| | Linux `x86_64`, `arm64` | Windows `x86_64` |
| --- | --- | --- |
| Blood `0.0.20` | Official build | No official build. Experimental, [built from source](https://github.com/anomalyco/blood/blob/v0.0.20/docs/windows-bootstrap.md) |
| Queue commands (`capture`, `list`, `approve`, …) | Yes | Should work with that compiler. Not tried |
| Window (`marrow ui`) | Wayland or X11, drawn with Vulkan. Needs the packages below | Direct3D 12. Not tried |
| `Attach…` | `zenity` or `kdialog` | The Windows file dialog |
| `Listen` and `speak` | The first of `pw-play`, `paplay`, `aplay`, `mpv` | PowerShell's `SoundPlayer`, or `ffplay` |
| Data folder | `$XDG_DATA_HOME/marrow`, or `~/.local/share/marrow` | `%APPDATA%\marrow` |
| Shortcuts | `Ctrl` for `⌘` | `Ctrl` for `⌘` |

If the window can't open, `marrow ui` says so and exits with status 2. The queue commands and the [browser preview](https://marrow-rushil.vercel.app) still work.

**Linux** (Ubuntu 24.04, or the same under WSL2 on Windows):

```sh
sudo apt-get update
sudo apt-get install -y git curl clang-19 lld-19 sqlite3
export BLOOD_CC=clang-19
curl -fsSL https://raw.githubusercontent.com/anomalyco/blood/v0.0.20/tools/install/install.sh -o install-blood.sh
sh install-blood.sh --version 0.0.20
export PATH="$HOME/.blood/bin:$PATH"

git clone https://github.com/rushilshahapurkar-sys/marrow.git
cd marrow
blood check
blood test
bash tools/check-sandbox.sh
blood build
sh examples/seed-demo.sh
MARROW_HOME="$HOME/Marrow Demo" ./marrow list
MARROW_HOME="$HOME/Marrow Demo" ./marrow approve 2
```

For the window, install these before `blood build`. If you built already, run `blood build` again.

```sh
sudo apt-get install -y unzip zenity mesa-vulkan-drivers fonts-noto-core libwayland-dev libxkbcommon-dev \
  libxcb1-dev libxcb-randr0-dev libfreetype-dev libharfbuzz-dev libfontconfig-dev
curl -fsSLO "https://github.com/gfx-rs/wgpu-native/releases/download/v29.0.1.1/wgpu-linux-$(uname -m)-release.zip"
sudo unzip -o "wgpu-linux-$(uname -m)-release.zip" 'include/*' 'lib/*' -d /usr/local
blood build
MARROW_HOME="$HOME/Marrow Demo" ./marrow ui
```

**Windows:** WSL2 with the Linux steps is the quickest way. For a native build, follow Blood's Windows guide from the `v0.0.20` tag, then in PowerShell, in this folder:

```powershell
blood check
blood test
blood build marrow.main -o marrow.exe
.\marrow.exe list
```

`tools/check-sandbox.sh` and `examples/seed-demo.sh` run in Git Bash. The second needs `sqlite3` on `PATH`.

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
- **?** opens a Quick Start card with the four steps and the shortcuts. `Esc` closes it.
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

Verify that the compiler rejects any attempt to grant `FsWrite` or `std.sys.Fs` inside the drafter, Pulse or a Sarvam client, tried on Bulbul and Saaras with exactly what each one holds. It also checks that only the executor calls `FsWrite` and only the player and the Linux file picker start a program:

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
  platform.blood         What differs on macOS, Linux and Windows, and the Linux file picker
  theme.blood            Design tokens
  prose.blood            Markdown to plain lines for the window
  ui_state.blood         Window state and updates
  ui.blood               Window, status strip and the workers
  ui_rail.blood          New task, Queue and Activity lists, and the toggles
  ui_pane.blood          Open draft, Refine field and approval bar
  ui_help.blood          Quick Start card behind the ? button
  light.blood            The crimson and bone light behind the window
  errors.blood           Closed AppError enum
  *_tests.blood          Offline unit and integration tests
tools/
  check-sandbox.sh       Compile-failure proof for drafter, Pulse and client isolation
examples/
  seed-demo.sh           Fills a separate demo queue, offline
  *.txt                  Sample circular and bill, both made up
assets/                  Banner, screenshots, demo and launch videos
web/                     Landing page and browser preview (Next.js)
```

## Hackathon Status

- **Day 1 (Done):** Headless CLI vertical slice, `bsqlite` queue + `undo_log`, hardened Sarvam 105B client, compile-time `needs` sandbox, offline test suite, Sarvam Document AI extraction through `capture --file`, and the native `pkg/ui` macOS window.
- **Day 2 (Done):** Pulse folder watcher with the Sarvam Prism gate and Undo, Sarvam Translate in ten Indian languages, and Sarvam Token Factory for quick titles and fast drafting.
- **Day 3 (Done):** Sarvam Bulbul reads drafts aloud in English and ten Indian languages, and Sarvam Saaras turns voice memos into drafts in Capture and Pulse.
- **Day 4 (Done):** Document-first window with Refine in place, a Finder picker for files, and the browser preview.
- **Day 5 (Done):** The crimson and bone look in the app and on the page, the Quick Start card, the 4-step browser tour, a demo queue in one command, and the launch video.
