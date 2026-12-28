"use client";

import { useEffect, useId, useState } from "react";
import { CALLS, seconds, type Step } from "@/lib/steps";
import { CheckIcon, ChevronIcon, CloseIcon } from "./icons";

const TICK_MS = 100;

/** Seconds since this line appeared, while the call runs. */
function Clock() {
  const [ms, setMs] = useState(0);
  useEffect(() => {
    const from = performance.now();
    const timer = setInterval(() => setMs(performance.now() - from), TICK_MS);
    return () => clearInterval(timer);
  }, []);
  return seconds(ms);
}

/** One Sarvam call: what it is doing or what came of it, how long it took, and what went in and out.
    The structure follows AffectUI's Tool Call Card. */
export function StepLine({ step }: { step: Step }) {
  const [open, setOpen] = useState(false);
  const body = useId();
  const running = step.status === "running";
  return (
    <li className="t-row">
      <div>
        <button type="button" aria-expanded={open} aria-controls={body} onClick={() => setOpen(!open)} className="group flex min-h-8 w-full items-center gap-3 text-left text-small outline-offset-[-2px]">
          <span className={`grid size-5 shrink-0 place-items-center rounded-full ${running ? "" : step.status === "done" ? "bg-control text-bone" : "bg-amber text-canvas"}`}>
            {running ? <span className="t-spin size-4 rounded-full border-[1.5px] border-control border-t-blood" /> : step.status === "done" ? <CheckIcon className="t-check size-3" /> : <CloseIcon className="size-3" />}
          </span>
          <span className="shrink-0 font-medium text-bone">{step.tool}</span>
          <span className={`line-clamp-1 min-w-0 flex-1 break-all ${running ? "t-shimmer" : "text-muted"}`}>{step.words}</span>
          <span className="shrink-0 tabular-nums text-muted">{running ? <Clock /> : step.ms !== undefined && seconds(step.ms)}</span>
          <ChevronIcon className={`t-turn text-muted group-hover:text-bone ${open ? "rotate-180" : ""}`} />
        </button>
        <div id={body} inert={!open} data-open={open} className="t-fold">
          <div>
            <dl className="mb-2 ml-8 mt-1 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-control bg-canvas p-3 text-small">
              <dt className="text-muted">Endpoint</dt>
              <dd className="break-words font-mono text-[12px]">{CALLS[step.tool]}</dd>
              <dt className="text-muted">Sent</dt>
              <dd className="min-w-0 break-words">{step.input}</dd>
              {step.output && (
                <>
                  <dt className="text-muted">Got back</dt>
                  <dd tabIndex={open ? 0 : -1} className="max-h-40 min-w-0 overflow-y-auto whitespace-pre-wrap break-words font-mono text-[12px]">{step.output}</dd>
                </>
              )}
            </dl>
          </div>
        </div>
      </div>
    </li>
  );
}
