# Design references for the web preview

Gathered 27 December 2026, and changed on 29 December. What was looked at, what is used and what is left out. 21st.dev and Hover.dev keep their component source behind an account, so those patterns (spotlight border, bento grid) are written here from scratch.

## AffectUI (agent run, approval, two-pane queue)

Source: the public MCP endpoint, `https://www.affectui.com/api/mcp` (`search_components`, `get_component`).

| Item | Tier | What the workspace takes from its public docs |
| --- | --- | --- |
| `approval-card` | Pro | Effect and exact target shown beside the buttons, quiet deny next to one primary approve, `⌘↵`, a resolved state in place of the card |
| `agent-run` | Pro | One line of steps, the current one marked, the draft in the work area |
| `agent-inbox` | Pro | Rows with one status tag each, one next step per row, a live region that says what changed |
| `agent-activity` | Pro | Who let it happen ("sorted by Pulse" or "you approved"), Undo on the row, the row stays and says Undone |
| `tool-call-card` | Free | One-line summary that opens to what went in |

The matching components are all Pro and need a key, so no AffectUI source is copied. Only the structure and behaviour in the open docs is followed.

Left out: risk badges, countdowns, "always allow", avatars, brand logos.

## Paper Shaders

Source: `@paper-design/shaders-react` 0.0.84.

- Used: `ShaderMount`, which runs the page's own shader in `src/components/Light.tsx`.
- The shader draws one arc of crimson light with a bone core. The broad arc follows the "Clean" gradient by @SujinBuilds, and the silk strands and grain follow "Riptide" from gradientarchive.com. Only the form is taken. The colours are Marrow's.
- It is in the hero, behind the workspace, in the sandbox figure (it sweeps in when the compiler refuses), under Bulbul's button (it flows faster while the voice plays) and in the footer. Text sits on the dark side of the arc or on a solid panel.
- The first version used `GodRays`.
- `speed: 0` under `prefers-reduced-motion`.

## Transitions.dev

Source: the installed `transitions-dev` skill.

| Where | Pattern | Values |
| --- | --- | --- |
| `Queue` / `Activity` | Tabs sliding | 250 ms, `cubic-bezier(0.22, 1, 0.36, 1)` |
| Queue and Activity rows | List row enter | 250 ms, `grid-template-rows` 0fr to 1fr |
| Drop zone | File dropzone | 150 ms, icon lifts 3 px, no zone scale |
| Buttons | Press | 80 ms down, 150 ms release, scale 0.97 |
| Running step | Shimmer text | 2 s, only while a call runs |

Every one has a `prefers-reduced-motion` guard.

## Bencho, hold to record

Source: `blocks/voice-note` (MIT, Lorenzo Cabra).

- Kept: press and hold, newest bar on the right, slide left 90 px to discard, Escape discards, under 500 ms is a tap, hold Space or Enter from the keyboard.
- Changed: Bencho's block draws a made-up level. Here the bars are the real microphone level, and letting go sends the recording.
- Left out: the clip player, the spring overshoot, `lucide-react`.
- Browsers record WebM or MP4, and Saaras is only verified with WAV, MP3 and M4A, so the recording is turned into 16 kHz mono WAV in the browser.

## Hairline

Source: `@lucasmarkes/hairline` 0.5.1 (MIT).

- Used: `Exploded`, in the sandbox section. Its four layers are the window, the drafter, the queue and the executor. Pointing at a layer lights its row, and a refused write lights the drafter.
- `Vault` was in the first version and is gone: it said "locked" without showing what is.

## The approval queue

A two-pane queue, not a chat. One item is open at a time, and the Refine bar changes its draft in place through `POST /api/refine`. A question in the bar gets one line above it and leaves the draft alone.

## Recorded and live

- Live: everything in the workspace. Each action calls Sarvam through this page's own routes.
- Recorded, and labelled so: the run in the hero, the compiler output in the sandbox section, and the sounds, translations, odds and latencies in the product grid.
- `npm run record` calls every API again and writes `src/lib/recorded.json` and `public/voices`. The page's other figures are in `src/lib/facts.ts`.
