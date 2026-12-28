"use client";

import { useEffect, useRef, useState } from "react";
import { Composer } from "./Composer";
import { FileIcon } from "./icons";
import { Pane } from "./Pane";
import { Rail } from "./Rail";
import { useMarrow } from "./useMarrow";

export function Workspace() {
  const marrow = useMarrow();
  const { open, changing } = marrow;
  const [file, setFile] = useState<File | null>(null);
  const [over, setOver] = useState(false);
  // Children fire their own enter and leave events, so the drop zone counts them.
  const depth = useRef(0);
  const panel = useRef<HTMLDivElement>(null);

  const approve = useRef<() => boolean>(() => false);
  useEffect(() => {
    approve.current = () => {
      if (!open || open.status !== "waiting" || changing) return false;
      marrow.decide(open, true);
      return true;
    };
  });
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey) || e.repeat || e.defaultPrevented) return;
      // A draft that is off screen must not be approved by a key press.
      const box = panel.current!.getBoundingClientRect();
      if (box.top > innerHeight * 0.6 || box.bottom < innerHeight * 0.4) return;
      if (approve.current()) e.preventDefault();
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  return (
    <section id="agent" aria-labelledby="agent-title" className="mx-auto max-w-[1360px] scroll-mt-6 px-6 pt-24 max-sm:px-4 max-sm:pt-16">
      <h2 id="agent-title" className="max-w-[14em] text-balance font-display text-display font-semibold">Hand it the thing you keep avoiding</h2>
      <div
        ref={panel}
        className="relative mt-10 grid h-[min(800px,calc(100svh-48px))] min-h-[600px] scroll-mt-6 grid-cols-[296px_minmax(0,1fr)] overflow-hidden rounded-[16px] border border-line bg-surface shadow-[0_40px_80px_-40px_#000] max-lg:h-auto max-lg:grid-cols-1"
        onDragEnter={(e) => { e.preventDefault(); depth.current += 1; setOver(true); }}
        onDragLeave={() => { depth.current -= 1; if (!depth.current) setOver(false); }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          depth.current = 0;
          setOver(false);
          if (!e.dataTransfer.files[0]) return;
          marrow.select(null);
          setFile(e.dataTransfer.files[0]);
        }}
      >
        <Rail marrow={marrow} />
        <div className="flex min-h-0 min-w-0 flex-col max-lg:h-[min(720px,86svh)]">
          {open ? <Pane key={open.id} item={open} marrow={marrow} /> : <Composer marrow={marrow} file={file} setFile={setFile} />}
        </div>
        <div aria-hidden={!over} data-over={over} className="t-drop pointer-events-none absolute inset-2 z-10 grid place-items-center rounded-panel border border-dashed border-bone bg-canvas/90">
          <p className="flex items-center gap-3 text-title"><span className="t-drop-icon"><FileIcon /></span>Let go to hand it over</p>
        </div>
      </div>
      <p className="mt-4 max-w-[60em] text-pretty text-small text-muted">
        Files and recordings go to Sarvam to be read. This page doesn&rsquo;t store them, and closing it clears everything. It runs the Mac app&rsquo;s prompts and models from a web server, so it can&rsquo;t touch the files on your computer. The samples are made up.
      </p>
    </section>
  );
}
