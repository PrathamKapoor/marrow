"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

/** The nav's Tour button sends this, and the workspace listens for it. */
export const TOUR_EVENT = "marrow:tour";
const SEEN_KEY = "marrow-tour";

/** Browsers can block storage. The tour then waits for its button, so it can't come back on every visit. */
export function tourSeen(): boolean {
  try {
    return localStorage.getItem(SEEN_KEY) !== null;
  } catch {
    return true;
  }
}
export function markTourSeen() {
  try {
    localStorage.setItem(SEEN_KEY, "seen");
  } catch {}
}

/** `at` names the `data-tour` parts that stay lit. The card is placed beside the first one. */
const STEPS = [
  {
    at: ["capture"],
    title: "Capture anything",
    body: "Start a task, attach a PDF or voice memo, or click a sample. Prism sorts the obvious chores. For the rest, Document AI or Saaras reads the file and Sarvam 105B writes the first draft.",
  },
  {
    at: ["refine"],
    title: "Refine in place",
    body: "There’s no chat thread. Type a quick change, like “shorter” or “more formal”, and the draft updates right where it is.",
  },
  {
    at: ["languages"],
    title: "10 Indian languages, read aloud",
    body: "Sarvam Translate puts the draft into any of 10 Indian languages. Click Listen, and Bulbul reads it to you.",
  },
  {
    at: ["decide", "activity"],
    title: "You approve every draft",
    body: "In the Mac app, no draft is saved until you press Approve. Blood’s compiler refuses a drafter that tries to write files. Pulse may sort an obvious chore by itself, and one click on Undo in Activity puts it back.",
  },
];
export const APPROVE_STEP = STEPS.length - 1;

type Box = { x: number; y: number; w: number; h: number };
const PAD = 6;
const GAP = 12;
const EDGE = 12;
const RADIUS = 10;

const part = (name: string) => document.querySelector<HTMLElement>(`[data-tour="${name}"]`);
const hole = ({ x, y, w, h }: Box) =>
  `M${x + RADIUS} ${y}h${w - 2 * RADIUS}a${RADIUS} ${RADIUS} 0 0 1 ${RADIUS} ${RADIUS}v${h - 2 * RADIUS}a${RADIUS} ${RADIUS} 0 0 1 ${-RADIUS} ${RADIUS}h${2 * RADIUS - w}a${RADIUS} ${RADIUS} 0 0 1 ${-RADIUS} ${-RADIUS}v${2 * RADIUS - h}a${RADIUS} ${RADIUS} 0 0 1 ${RADIUS} ${-RADIUS}z`;

const clamp = (value: number, max: number) => Math.max(EDGE, Math.min(value, max));

/** Beside a narrow part, else below it, else above it, and always on the screen. */
function place(box: Box, card: HTMLElement) {
  const { offsetWidth: w, offsetHeight: h } = card;
  const beside = box.w < innerWidth / 2 && box.x + box.w + GAP + w + EDGE <= innerWidth;
  const below = box.y + box.h + GAP;
  const x = beside ? box.x + box.w + GAP : box.x;
  const y = beside ? box.y + GAP : below + h + EDGE <= innerHeight ? below : box.y - GAP - h;
  return { x: clamp(x, innerWidth - w - EDGE), y: clamp(y, innerHeight - h - EDGE) };
}

/** A walk through the live workspace. The lit part keeps working, and everything else waits behind the dim. */
export function Tour({ step, setStep, close }: { step: number; setStep: (step: number) => void; close: () => void }) {
  const card = useRef<HTMLDivElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const [view, setView] = useState({ boxes: [] as Box[], x: 0, y: 0, width: 0, height: 0 });
  const { at, title, body } = STEPS[step];
  const last = step === STEPS.length - 1;

  // The lit parts move with scrolling, resizing and new drafts, so they are measured on every frame while the tour is open.
  useLayoutEffect(() => {
    let frame = 0;
    let before = "";
    const measure = () => {
      frame = requestAnimationFrame(measure);
      const boxes = at.flatMap((name) => {
        const box = part(name)?.getBoundingClientRect();
        return box ? [{ x: box.x - PAD, y: box.y - PAD, w: box.width + 2 * PAD, h: box.height + 2 * PAD }] : [];
      });
      if (!boxes.length || !card.current) return;
      const now = { boxes, ...place(boxes[0], card.current), width: innerWidth, height: innerHeight };
      const key = JSON.stringify(now);
      if (key !== before) setView(now);
      before = key;
    };
    measure();
    return () => cancelAnimationFrame(frame);
  }, [at]);

  useEffect(() => {
    next.current?.focus({ preventScroll: true });
    const target = part(at[0]);
    const panel = target?.closest<HTMLElement>("[data-tour-panel]");
    if (!target || !panel || !card.current) return;
    // A panel that fits stays put for the whole tour. On a phone each part is brought up with the card under it.
    const fits = panel.offsetHeight + 2 * EDGE <= innerHeight;
    const box = (fits ? panel : target).getBoundingClientRect();
    const height = fits ? box.height : box.height + GAP + PAD + card.current.offsetHeight;
    scrollTo({ top: scrollY + box.top - Math.max(EDGE + PAD, (innerHeight - height) / 2) });
  }, [at]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return close();
      if (e.key !== "Tab") return;
      // Tab goes round the card and the lit parts, not the page behind the dim.
      const stops = [card.current, ...at.map(part)].flatMap((el) => (!el ? [] : [el, ...el.querySelectorAll<HTMLElement>("button, input")])).filter((el) => el.matches("button:enabled, input:enabled") && el.tabIndex >= 0 && el.offsetParent);
      const from = stops.indexOf(document.activeElement as HTMLElement);
      e.preventDefault();
      stops[(from + (e.shiftKey ? (from < 0 ? 0 : -1) : 1) + stops.length) % stops.length]?.focus();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [at, close]);

  const { boxes, x, y, width, height } = view;
  const holes = boxes.map(hole).join("");
  return (
    <div className="t-page fixed inset-0 z-50 pointer-events-none">
      <svg aria-hidden="true" className="absolute inset-0 size-full">
        {/* Only the dim takes clicks. The holes let them through. */}
        <path d={`M0 0h${width}v${height}h${-width}z${holes}`} fillRule="evenodd" className="pointer-events-auto fill-canvas/75" />
        <path d={holes} className="fill-none stroke-bone/70" />
      </svg>
      <div
        ref={card}
        role="dialog"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        className={`pointer-events-auto absolute left-0 top-0 w-[352px] max-w-[calc(100vw-24px)] rounded-panel border border-line bg-lifted p-5 shadow-[0_32px_64px_-16px_#0c0a0acc] ${boxes.length ? "" : "invisible"}`}
        style={{ transform: `translate(${x}px, ${y}px)` }}
      >
        <div key={step} className="t-page">
          <p className="text-small tabular-nums text-muted">Step {step + 1} of {STEPS.length}</p>
          <h3 id="tour-title" className="mt-1 text-title font-medium">{title}</h3>
          <p id="tour-body" className="mt-2 text-pretty text-muted">{body}</p>
        </div>
        <div aria-hidden="true" className="mt-5 flex gap-1">
          {STEPS.map((s, i) => <span key={s.title} className={`h-0.5 flex-1 rounded-full transition-colors ${i === step ? "bg-blood" : "bg-control"}`} />)}
        </div>
        <div className="mt-4 flex items-center gap-2">
          <button type="button" onClick={close} className="t-press -ml-3 h-9 rounded-control px-3 text-muted hover:text-bone">Skip</button>
          <span className="flex-1" />
          {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className="t-press h-9 rounded-control px-4 text-bone hover:bg-control">Back</button>}
          <button ref={next} type="button" onClick={() => (last ? close() : setStep(step + 1))} className="t-press h-9 rounded-control bg-bone px-4 font-medium text-canvas hover:bg-white">{last ? "Done" : "Next"}</button>
        </div>
      </div>
    </div>
  );
}
