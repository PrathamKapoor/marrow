# Marrow × Blood

The window is for one job: read what Marrow prepared, see what approving changes on disk, decide, move on. It is used many times a day, mostly from the keyboard, so nothing animates, and decoration stays behind the words. There is no chat: Marrow shows a document, changes it when told how, and asks for permission.

All values live in [`src/theme.blood`](src/theme.blood). Layout code uses the names, never a colour or size of its own.

## Colour

Matte and warm surfaces in front of one light. The surfaces, tint and text colour are the colour values of [Leech](https://github.com/cyriltovena/leech), another Blood app. No Leech code is used.

| Token | Value | Use |
| --- | --- | --- |
| `CANVAS` | `#0B0809` | Window |
| `SURFACE` / `LIFTED` | `#1A1416` / `#2A2123` | Fields, the tab tray, the unfolded source and the approval bar / the same under the pointer, and badges |
| `SHEET` | `#120D0E` | The solid page a draft is read on, and the box a new task is typed in |
| `HAIRLINE` | `#382C2E` | 1 pt borders and rules |
| `RIM` / `BLOOD_RIM` | `#4A3D40` / `#EC6A66` | The edge of panels and quiet buttons / of `Approve` |
| `BORDER_ACTIVE` | `#98515A` | A field with text in it |
| `TEXT` / `MUTED` | `#F4EAE4` / `#A59D9A` | Content / everything about the content |
| `CONTROL` / `CONTROL_HOVER` | `#332A2C` / `#453A3C` | Every button that isn't `Approve` |
| `BLOOD`, `_HOVER`, `_PRESSED` | `#D9383A`, `#C92F32`, `#B02629` | `Approve`, the only solid red button. Also the live dot, and `_PRESSED` behind the open row's symbol |
| `ON_BLOOD` | `#FFFFFF` | The `Approve` label. `TEXT` falls short of 4.5:1 there, and so would white on a lighter hover, so hover goes darker |
| `TINT_EDGE` to `TINT` | `#4A0E12` to `#28030B` | Behind the open row, left to right |
| `CARET` | `#FF988A` | Text caret |
| `SAGE` | `#7FA487` | Done, written |
| `AMBER` on `AMBER_FILL` | `#F2A65A` on `#3A2410` | Errors, always beside an `ERR` badge |

## The light

A crimson and bone arc on obsidian, the same one as on the website. [`src/light.blood`](src/light.blood) is the website's shader worked out once at launch, held still, and shown as an image behind the whole window.

- It is bright only in the new-task view. Behind an open draft it drops to 40%, and only the 10 pt around the sheet shows.
- Drafts, fields and the approval bar are on solid panels. The rail hides 88% of the light.
- The only words straight on it are the new-task view's, on its dark side. A test measures both cases at five window sizes and fails under 4.5:1.
- If the image can't be made, the window is plain obsidian and everything still works.

## Space, shape and type

- Space: 4, 8, 12, 16, 24, 32.
- Radius: 14 for panels, 8 for fields, buttons and rows, 4 for badges.
- Type: the toolkit's sans at 30 for the new-task headline, 18 for draft titles, 14 for drafts, 13 for controls, 11 for details. Paths are monospace at 11.
- The rail takes 32% of the width, between 240 and 380 pt. Draft lines stop at 680 pt.
- The window opens at 1080 × 720 and goes no smaller than 780 × 620.

## Layout

1. **Rail.** `New task` and `Attach…`, which opens Finder's own picker, then the lists. `Queue` lists what waits, newest first, one title per row, with a symbol and a word for where it came from. `Activity` lists what was decided, latest first, with the path as the approval bar showed it. A dismissed draft says "Not written". A file move has an `Undo` button until it is undone. What Pulse brought in says `PULSE`, and a captured recording `VOICE`. At the foot sit two small toggles: Pulse, and the model that drafts and refines (`105B` or `DeepSeek`). They are filled with `CONTROL` while on, never red.
2. **Draft.** A header that never scrolls away: the title, one quiet line that names what worked on it (`Document AI · Sarvam 105B · Read-only`), what it was made from, folded to a line, and a row of languages (`EN` and ten Indian languages, only for drafts that become a file) with `Listen` at its end. Then the draft. With none open, this is where a new task is typed.
3. **Refine.** One line and `Update`, right above the approval bar. It changes the open draft in place and keeps no conversation. A file move has none, because its paths can't be changed by asking.
4. **Approval bar.** What approving does and the exact path, beside `Dismiss` and `Approve`. It never scrolls away, so nothing can be approved with its effect out of sight.
5. **Status strip.** The count or the running step, then an error or the last result, then the shortcuts and a `?`. It opens the Quick Start card over a dimmed window. No shortcut reaches the draft behind the card, and `Esc`, `Close` or a click outside closes it.

## Behaviour

- **Side by side, never nested.** The rail and the draft each scroll under the pointer. Nested areas trap a trackpad.
- **Nothing is selected at first.** The window takes the keyboard as it opens, so a `⌘↵` meant for another app must find nothing to approve. `⌘↓` or a click starts.
- **One decision per press.** `Approve` and `Dismiss` stay off for 0.4 s after use, so a double click or a held key can't decide the next draft too.
- **Words being replaced can't be decided.** While `Update` runs, the draft is dimmed and `Approve`, `Dismiss`, `Listen` and the languages do nothing. The new words keep `Approve` off for another 0.4 s.
- **A request that changed nothing says so**, and goes back in the field to be finished. What the model claims it did is only shown when the words really changed.
- **What is typed in Refine stays with its draft.**
- **A finished draft doesn't move the selection.** It opens by itself only when no draft is open and nothing is being typed.
- **The language on screen is the one that is written.** A new translation keeps `Approve` off for 0.4 s as it lands, so a press meant for the old words misses.
- **`Listen` is as quiet as the languages beside it**, and keeps its size as it turns into `Stop`. The sound belongs to the draft on screen: opening another draft, changing its language, deciding it or closing the window stops it.
- **Pulse starts off and never takes the selection.** It leaves files that were already there alone, moves a file unasked only when Prism is at least 90% sure it is a chore, and never sorts a file again after `Undo`.
- **A failed task gives the text back**, unless you have started typing the next one.
- **A store that can't be read never looks like an empty queue.**

| Key | Does |
| --- | --- |
| `↩` in a field | Draft the new task, or update the open draft |
| `⌘↵` | Approve the open draft. In a field with something typed, the same as `↩` |
| `⌘D` | Dismiss the open draft |
| `⌘N` | Start a new task |
| `⌘↑` `⌘↓` | Open the draft above or below |

## Limits of Blood 0.0.20

- The keyboard focus ring's colour comes from the toolkit's theme.
- There is no scroll bar, and no call to scroll a row into view. `⌘↓` can move past the visible part of the rail, but the draft it opens always shows.
- Files can't be dropped on the window. `Attach…` opens the picker, from the toolkit's `ui.desktop` package.
- Fonts have no line height or letter spacing setting.
- Text is clipped to the height of Latin letters, so the lowest marks of Tamil, Odia and other Indian scripts lose about a pixel.

## Planned Design Elevation Stack (Day 4 Web Preview & Polish)

For the web preview, the launch page and the Vercel live link. None of these is a dependency of the Blood app.

1. [Astryx](https://astryx.atmeta.com/): React 19 and StyleX foundations for the web preview.
2. [Hallmark](https://github.com/nutlope/hallmark): web audit against generic AI design, with `sloplint`.
3. [21st.dev](https://21st.dev/): React component and Taste references.
4. [Hairline](https://github.com/lucasmarkes/hairline): interactive isometric line figures such as `Padlock`, `Vault` and `Exploded` for the launch page.
5. [Unslop](https://github.com/heydamir/unslop): pass-by-pass redline audit and a before/after story video.
