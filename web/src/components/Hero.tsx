"use client";

import { GodRays } from "@paper-design/shaders-react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { BINARY, REPO, SPECS } from "@/lib/facts";
import { HeroRun } from "./HeroRun";
import { DownIcon } from "./icons";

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
        <GodRays
          className="size-full"
          colorBack="#0c0a0a"
          colorBloom="#d9383a"
          colors={["#d9383a", "#8f2024", "#4a1214", "#d9383acc"]}
          density={0.34}
          spotty={0.32}
          midSize={0.16}
          midIntensity={0.35}
          intensity={0.72}
          bloom={0.3}
          offsetX={0.34}
          offsetY={-0.52}
          speed={still ? 0 : 0.8}
          frame={24_000}
        />
      </motion.div>
      {/* Keeps the words on calm, dark ground wherever the rays turn. */}
      <div aria-hidden="true" className="hero-shade absolute inset-0 -z-10" />

      <nav className="mx-auto flex h-20 w-full max-w-[1360px] shrink-0 items-center justify-between px-6 max-sm:h-16 max-sm:px-4">
        <span className="font-display text-heading font-semibold">Marrow</span>
        <a href={REPO} className="t-press -mr-3 rounded-control px-3 py-2 text-bone/80 hover:text-bone">Source on GitHub</a>
      </nav>

      <motion.div style={{ y: words, opacity: fade }} className="mx-auto grid w-full max-w-[1360px] flex-1 grid-cols-[minmax(0,1fr)_432px] items-center gap-12 px-6 py-8 max-lg:grid-cols-1 max-lg:gap-10 max-sm:px-4 max-sm:py-6">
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

      <dl className="mx-auto grid w-full max-w-[1360px] shrink-0 grid-cols-4 px-6 pb-8 max-sm:grid-cols-2 max-sm:gap-y-4 max-sm:px-4">
        {SPECS.map((s) => (
          <div key={s.label} className="flex flex-col-reverse border-l border-bone/20 pl-4">
            <dt className="text-small text-bone/70">{s.label}</dt>
            <dd className="font-display text-heading font-semibold tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}
