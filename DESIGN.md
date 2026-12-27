# Marrow × Blood

The window is for one job: read what Marrow prepared, see what approving changes on disk, decide, move on. It is used many times a day, mostly from the keyboard, so nothing animates and nothing decorates. There is no chat: Marrow shows work and asks for permission.

All values live in [`src/theme.blood`](src/theme.blood). Layout code uses the names, never a colour or size of its own.

## Colour

Matte and warm. No gradients, glows, shadows or glass. The reds, surfaces and text colour are the colour values of [Leech](https://github.com/cyriltovena/leech), another Blood app. No Leech code is used.

| Token | Value | Use |
| --- | --- | --- |
| `CANVAS` | `#0B0809` | Window |
| `SURFACE` / `LIFTED` | `#1A1416` / `#2A2123` | Fields, the tab tray and the dock / the same under the pointer, and badges |
| `HAIRLINE` | `#382C2E` | 1 pt borders and rules |
| `BORDER_ACTIVE` | `#98515A` | A field with text in it, and `Capture` once there is a prompt |
| `TEXT` / `MUTED` | `#F4EAE4` / `#A59D9A` | Content / everything about the content |
| `CONTROL` / `CONTROL_HOVER` | `#332A2C` / `#453A3C` | Every button that isn't `Approve` |
| `BLOOD`, `_HOVER`, `_PRESSED` | `#D8152D`, `#EC2A40`, `#B81128` | `Approve`, the only solid red button. Also the selected row's 3 pt bar and the live dot |
| `ON_BLOOD` | `#FFFFFF` | The `Approve` label. `TEXT` falls just short of 4.5:1 there |
| `TINT` | `#28030B` | Behind the selected row |
| `CARET` | `#FF988A` | Text caret |
| `SAGE` | `#7FA487` | Done, written |
| `AMBER` on `AMBER_FILL` | `#F2A65A` on `#3A2410` | Errors, always beside an `ERR` badge |

## Space, shape and type

- Space: 4, 8, 12, 16, 24, 32.
- Radius: 6 for fields and buttons, 4 for badges.
- Type: the toolkit's sans at 15 for titles, 13 for content, 11 for details. Paths are monospace at 11.
- The rail takes 32% of the width, between 240 and 380 pt. Draft lines stop at 680 pt.
- The window opens at 1080 × 720 and goes no smaller than 780 × 480.

## Layout

1. **Command bar.** Prompt, optional path of a PDF, image or voice memo, `Capture`, and one line for the running step. At its right end sit two small toggles: Pulse, and the drafting model (`105B` or `DeepSeek`). They are filled with `CONTROL` while on, never red.
2. **Rail.** `Queue` lists what waits, newest first, one title per row. `Activity` lists what was decided, latest first, with the path as the dock showed it. A skip says "Not written". A file move has an `Undo` button until it is undone. What Pulse brought in has a `PULSE` badge, and a captured recording a `VOICE` one.
3. **Draft.** A header that never scrolls away, with one row of languages under it (`EN` and ten Indian languages, only for drafts that become a file) and `Listen` at its end, the draft, then what it was made from: the request and the text read from the file, set apart by a rule.
4. **Dock.** What approving does and the exact path, beside `Skip` and `Approve`. It never scrolls away, so nothing can be approved with its effect out of sight.
5. **Status strip.** The count, then an error or the last result, then the shortcuts.

## Behaviour

- **Side by side, never nested.** The rail and the draft each scroll under the pointer. Nested areas trap a trackpad.
- **Nothing is selected at first.** The window takes the keyboard as it opens, so a `⌘↵` meant for another app must find nothing to approve. `⌘↓` or a click starts.
- **One decision per press.** `Approve` and `Skip` stay off for 0.4 s after use, so a double click or a held key can't decide the next draft too.
- **A path shows its file name when it isn't being edited.** The name is a button that opens the field, so the shortened text can never be what is captured.
- **A finished capture doesn't move the selection.** You may be reading something else.
- **The language on screen is the one that is written.** A new translation keeps `Approve` off for 0.4 s as it lands, so a press meant for the old words misses.
- **`Listen` is as quiet as the languages beside it**, and keeps its size as it turns into `Stop`. The sound belongs to the draft on screen: opening another draft, changing its language, deciding it or closing the window stops it.
- **Pulse starts off and never takes the selection.** It leaves files that were already there alone, moves a file unasked only when Prism is at least 90% sure it is a chore, and never sorts a file again after `Undo`.
- **A failed capture gives the text back**, unless you have started typing the next one.
- **A store that can't be read never looks like an empty queue.**

| Key | Does |
| --- | --- |
| `↩` in a field | Capture |
| `⌘↵` | Approve the open draft. In a field, with a prompt typed, capture instead |
| `⌘D` | Skip the open draft |
| `⌘↑` `⌘↓` | Open the draft above or below |

## Limits of Blood 0.0.20

- The keyboard focus ring's colour comes from the toolkit's theme.
- There is no scroll bar, and no call to scroll a row into view. `⌘↓` can move past the visible part of the rail, but the draft it opens always shows.
- Files can't be dropped on the window. Paste the path.
- Fonts have no line height or letter spacing setting.
- Text is clipped to the height of Latin letters, so the lowest marks of Tamil, Odia and other Indian scripts lose about a pixel.

## Planned Design Elevation Stack (Day 4 Web Preview & Polish)

For the web preview, the launch page and the Vercel live link. None of these is a dependency of the Blood app.

1. [Astryx](https://astryx.atmeta.com/): React 19 and StyleX foundations for the web preview.
2. [Hallmark](https://github.com/nutlope/hallmark): web audit against generic AI design, with `sloplint`.
3. [21st.dev](https://21st.dev/): React component and Taste references.
4. [Hairline](https://github.com/lucasmarkes/hairline): interactive isometric line figures such as `Padlock`, `Vault` and `Exploded` for the launch page.
5. [Unslop](https://github.com/heydamir/unslop): pass-by-pass redline audit and a before/after story video.
