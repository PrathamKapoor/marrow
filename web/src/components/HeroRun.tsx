"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import recorded from "@/lib/recorded.json";
import { seconds } from "@/lib/steps";
import { proseLines } from "@/lib/text";
import { CheckIcon, FileIcon } from "./icons";

const { steps, title, body } = recorded.run;
const SHOWN_LINES = 3;
const lines = proseLines(body).filter((l) => l.kind === "item").slice(0, SHOWN_LINES);
const START_MS = 900;

/** Plays one real run at the speed it ran, then waits for you like the app does. */
export function HeroRun() {
  const still = useReducedMotion();
  // How many calls have finished. -1 is before the first one starts.
  const [done, setDone] = useState(-1);
  const [choice, setChoice] = useState<"" | "Approved" | "Skipped">("");
  const ready = done >= steps.length;

  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => setDone(still ? steps.length : done + 1), still ? 0 : done < 0 ? START_MS : steps[done].ms);
    return () => clearTimeout(timer);
  }, [done, ready, still]);

  useEffect(() => {
    if (!ready || choice) return;
    const onKey = (e: KeyboardEvent) => {
      // Further down the page the same keys belong to the live agent.
      if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey) || e.repeat || scrollY > innerHeight / 2) return;
      e.preventDefault();
      setChoice("Approved");
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [ready, choice]);

  return (
    <section aria-label="A recorded run" className="flex h-[480px] w-full max-w-[480px] flex-col overflow-hidden rounded-[16px] border border-bone/15 bg-canvas/80 shadow-[0_32px_64px_-24px_#000] backdrop-blur-xl max-lg:mx-0">
      <div className="flex h-12 shrink-0 items-center justify-between gap-4 border-b border-bone/10 px-4 text-small">
        <span className="flex min-w-0 items-center gap-2"><FileIcon className="text-muted" /><span className="truncate">society-circular.pdf</span></span>
        <span className="shrink-0 text-muted">Recorded run</span>
      </div>

      <ol className="shrink-0 px-4 py-3">
        {steps.map((s, i) => {
          const state = done > i ? "done" : done === i ? "running" : "next";
          return (
            <li key={s.id} className={`flex h-8 items-center gap-3 text-small transition-opacity duration-300 ${state === "next" ? "opacity-40" : ""}`}>
              <span className={`grid size-5 shrink-0 place-items-center rounded-full ${state === "done" ? "bg-control" : ""}`}>
                {state === "done" ? <CheckIcon className="t-check size-3" /> : state === "running" ? <span className="t-spin size-4 rounded-full border-[1.5px] border-control border-t-blood" /> : <span className="size-1.5 rounded-full bg-muted" />}
              </span>
              <span className="shrink-0 font-medium">{s.tool}</span>
              <span className={`min-w-0 flex-1 truncate ${state === "running" ? "t-shimmer" : "text-muted"}`}>{state === "done" ? s.words : state === "running" ? "Working" : ""}</span>
              <span className="tabular-nums text-muted">{state === "done" && seconds(s.ms)}</span>
            </li>
          );
        })}
      </ol>

      <div className="min-h-0 flex-1 overflow-hidden border-t border-bone/10 px-4">
        {ready && (
          <div className="t-page fade-end h-full overflow-hidden pt-4">
            <h2 className="line-clamp-2 text-balance text-title font-medium">{title}</h2>
            <ol className="mt-3 space-y-2 text-muted">
              {lines.map((l) => <li key={l.text} className="flex gap-2"><span className="tabular-nums">{"marker" in l && l.marker}</span><span className="line-clamp-2">{l.text}</span></li>)}
            </ol>
          </div>
        )}
      </div>

      <div aria-live="polite" className="flex h-16 shrink-0 items-center justify-end gap-2 border-t border-bone/10 px-4">
        {choice ? (
          <>
            <p className="t-page flex-1 text-small text-muted">{choice === "Approved" ? "Approved. This is when the Mac app writes the file." : "Skipped. Nothing was written."}</p>
            <button type="button" onClick={() => { setChoice(""); setDone(-1); }} className="t-press h-10 rounded-control bg-control px-4 hover:bg-control-hover">Replay</button>
          </>
        ) : ready ? (
          <>
            <span className="flex-1 text-small text-muted">Waiting for you</span>
            <button type="button" onClick={() => setChoice("Skipped")} className="t-press h-10 rounded-control px-4 text-muted hover:text-bone">Skip</button>
            <button type="button" onClick={() => setChoice("Approved")} className="t-press h-10 rounded-control bg-blood px-4 font-medium text-white hover:bg-blood-hover">
              Approve <kbd className="ml-1 font-sans pointer-coarse:hidden">⌘↵</kbd>
            </button>
          </>
        ) : (
          <span className="flex-1 text-small text-muted">Nothing is written until you approve</span>
        )}
      </div>
    </section>
  );
}
