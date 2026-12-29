"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { BINARY, REPO, SPECS } from "@/lib/facts";
import { HeroRun } from "./HeroRun";
import { DownIcon } from "./icons";
import { Light } from "./Light";
import { TOUR_EVENT } from "./Tour";

export function Hero() {
  const still = useReducedMotion();
  const header = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: header, offset: ["start start", "end start"] });
  const light = useTransform(scrollYProgress, [0, 1], still ? ["0%", "0%"] : ["0%", "24%"]);
  const words = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [0, 120]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, still ? 1 : 0]);

  return (
    <header ref={header} className="relative isolate flex min-h-svh flex-col overflow-hidden border-b border-line">
      <motion.div aria-hidden="true" className="absolute inset-0 -z-10" style={{ y: light }}>
        <Light center={[-1.72, 1.5]} radius={1.35} width={0.9} speed={1} className="max-lg:hidden" />
        <Light center={[-0.4, 1.24]} radius={0.56} width={0.45} speed={1} className="lg:hidden" />
      </motion.div>
      <nav className="mx-auto flex h-20 w-full max-w-[1360px] shrink-0 items-center justify-between px-6 max-sm:h-16 max-sm:px-4">
        <span className="font-display text-heading font-semibold">Marrow</span>
        <div className="flex gap-1">
        <button type="button" onClick={() => dispatchEvent(new Event(TOUR_EVENT))} className="t-press rounded-control bg-canvas/85 px-4 py-2 text-bone hover:bg-canvas max-lg:bg-transparent max-sm:px-2">Tour</button>
        <a href={REPO} className="t-press rounded-control bg-canvas/85 px-4 py-2 text-bone hover:bg-canvas max-lg:-mr-4 max-lg:bg-transparent">Source on GitHub</a>
        </div>
      </nav>

      <motion.div style={{ y: words, opacity: fade }} className="mx-auto grid w-full max-w-[1360px] flex-1 grid-cols-[minmax(0,1fr)_432px] items-center gap-12 px-6 py-8 max-lg:grid-cols-1 max-lg:gap-24 max-sm:px-4 max-sm:py-6">
        <div>
          <h1 className="font-display text-hero font-bold">Put it off. <span className="block">Marrow drafts it.</span></h1>
          <p className="mt-6 max-w-[32em] text-pretty text-title text-bone/80 max-sm:mt-4 max-sm:text-body">
            Give it the circular, the voice memo or the thought. It writes the draft, and nothing happens until you approve.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#agent" className="t-press inline-flex h-12 items-center gap-2 rounded-control bg-bone px-6 font-medium text-canvas hover:bg-white">
              Open Live Agent<DownIcon />
            </a>
            <a href={REPO} className="t-press inline-flex h-12 items-center rounded-control border border-bone/20 bg-canvas/60 px-6 text-bone hover:border-bone/40 hover:bg-canvas/80">
              GitHub · {BINARY} macOS Binary
            </a>
          </div>
        </div>
        <HeroRun />
      </motion.div>

      <div className="shrink-0 border-t border-line bg-canvas">
      <dl className="mx-auto grid max-w-[1360px] grid-cols-4 px-6 max-sm:grid-cols-2 max-sm:px-4">
        {SPECS.map((s) => (
          <div key={s.label} className="flex flex-col-reverse border-l border-line py-5 pl-5 last:border-r max-sm:pl-4">
            <dt className="text-small text-bone/70">{s.label}</dt>
            <dd className="font-display text-heading font-semibold tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
      </div>
    </header>
  );
}
