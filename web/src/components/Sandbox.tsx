"use client";

import { Exploded } from "@lucasmarkes/hairline/react";
import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { CHECKS, REPO } from "@/lib/facts";
import { Light } from "./Light";
import { Reveal } from "./Reveal";

/* What Blood 0.0.20 printed on 27 December 2026 when each function was added to a copy of the app and checked.
   The functions held the drafter's own list. Hints and the repeated source line are left out. */
const REFUSED = (right: string) => [
  `rejected service_wiring: this call needs \`${right}\`,`,
  "which the enclosing definition does not hold",
  "  at src/sneak.blood:4:5",
  "error: 1 definition(s) refused",
];
const TRIES = [
  { label: "Write a file", code: 'FsWrite.write_new("/tmp/x", "x")?', fails: "AppError", refused: REFUSED("marrow.FsWrite") },
  { label: "Delete a file", code: 'std.sys.Fs.remove("/tmp/x")?', fails: "std.sys.IoError", refused: REFUSED("std.sys.Fs") },
  { label: "Read a file", code: 'let _ = FsRead.read_file("/tmp/x")?', fails: "AppError", refused: null },
];

/** From the top down. The figure counts its layers from the bottom up. */
const LAYERS = [
  { name: "Window", job: "Shows the draft and takes your approval" },
  { name: "Drafter", job: "Reads files and calls Sarvam. Can't write" },
  { name: "Queue", job: "Holds each draft until you decide" },
  { name: "Executor", job: "Writes the file once you approve" },
];
const DRAFTER = 1;
/** A pause to read the command in. The real check took 4.3 seconds. */
const REPLAY_MS = 1100;

export function Sandbox() {
  const still = useReducedMotion();
  const [tried, setTried] = useState(0);
  const [phase, setPhase] = useState<"idle" | "checking" | "done">("idle");
  const [layer, setLayer] = useState<number | null>(null);
  const it = TRIES[tried];

  useEffect(() => {
    if (phase !== "checking") return;
    const timer = setTimeout(() => setPhase("done"), still ? 0 : REPLAY_MS);
    return () => clearTimeout(timer);
  }, [phase, still, tried]);

  const lit = layer ?? (phase === "done" ? DRAFTER : null);
  return (
    <section aria-labelledby="sandbox-title" className="mx-auto max-w-[1360px] px-6 pt-32 max-sm:px-4 max-sm:pt-20">
      <Reveal className="grid grid-cols-[minmax(0,1fr)_minmax(0,28em)] items-end gap-x-12 gap-y-4 max-lg:grid-cols-1">
        <h2 id="sandbox-title" className="text-balance font-display text-display font-semibold">Try to break the sandbox</h2>
        <p className="text-pretty text-muted">In the Mac app, every function lists what it may use. The drafter may read files and call Sarvam. Writing isn&rsquo;t on its list, so code that tries doesn&rsquo;t compile.</p>
      </Reveal>

      <Reveal className="mt-10 grid grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] overflow-hidden rounded-[16px] border border-line bg-surface max-lg:grid-cols-1">
        <div className="flex min-w-0 flex-col border-r border-line max-lg:border-b max-lg:border-r-0">
          <div className="border-b border-line p-6 max-sm:p-4">
            <p className="text-small text-muted">Click one to try it with the drafter&rsquo;s rights</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {TRIES.map((t, i) => {
                const on = phase !== "idle" && tried === i;
                return (
                  <button key={t.label} type="button" aria-pressed={on} onClick={() => { setTried(i); setPhase("checking"); }} className={`t-press h-10 rounded-control border px-4 text-bone ${on ? "border-control-hover bg-control" : "border-line hover:bg-control"}`}>
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>
          <pre tabIndex={0} aria-label="Blood code" className="overflow-x-auto p-6 font-mono text-small leading-6 text-muted max-sm:p-4">
            {`priv fn sneak()\n    needs { FsRead, SarvamApi, TokenFactory, Prism, Translate,\n            DocAi, Saaras, Bulbul, Player, Db }\n    fails { ${it.fails} }\n{\n    `}
            <span key={tried} className={`t-page -mx-1 inline-block rounded-badge px-1 transition-colors ${phase === "done" && it.refused ? "bg-blood text-white" : "bg-control text-bone"}`}>{it.code}</span>
            {"\n}"}
          </pre>
          <div className="flex-1 border-t border-line bg-canvas p-6 max-sm:p-4">
            <div aria-live="polite" className="min-h-32 overflow-x-auto whitespace-pre font-mono text-small leading-6">
              <p className="text-muted">$ blood check</p>
              {phase === "checking" && <p><span className="t-shimmer">checking</span></p>}
              {phase === "done" && (
                <div key={tried} className="t-page">
                  {it.refused ? it.refused.map((line, i) => <p key={line} className={i === 2 ? "text-muted" : ""}>{line}</p>) : <p className="text-sage">ok: check</p>}
                </div>
              )}
            </div>
            <p className="mt-4 text-small text-muted">This replays recorded output from Blood 0.0.20. The compiler doesn&rsquo;t run in this page.</p>
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          <div className="relative isolate flex flex-1 flex-col justify-center overflow-hidden bg-canvas">
          {/* The light sweeps in when the compiler refuses. */}
          <Light center={[-1.75, 1.62]} radius={1.52} width={0.72} className={`transition-transform duration-1000 ease-out-smooth motion-reduce:transition-none ${phase === "done" && it.refused ? "" : "translate-x-[22%] translate-y-[18%]"}`} />
          <div className="figure mx-auto w-full max-w-[440px] p-6">
            <div className="-translate-y-6 lg:scale-140">
              <Exploded play={!still} intensity={1.4} label="Four layers of the app, one above the other" onRead={(text) => setLayer(/^0[1-4]/.test(text) ? LAYERS.length - Number(text[1]) : null)} />
            </div>
          </div>
          </div>
          <ol className="border-t border-line p-3">
            {LAYERS.map((l, i) => (
              <li key={l.name} className={`flex min-h-10 items-center gap-4 py-1.5 rounded-control px-3 transition-colors ${lit === i ? "bg-control" : ""}`}>
                <span aria-hidden="true" className={`size-1.5 rounded-full transition-colors ${lit === i ? "bg-blood" : "bg-dash"}`} />
                <span className="w-20 shrink-0 font-medium">{l.name}</span>
                <span className="flex-1 text-small text-muted">{l.job}</span>
              </li>
            ))}
          </ol>
          <p className="border-t border-line px-6 py-4 text-small text-muted max-sm:px-4">
            <a href={`${REPO}/blob/main/tools/check-sandbox.sh`} className="text-bone underline decoration-muted underline-offset-4 hover:decoration-bone">tools/check-sandbox.sh</a> passes {CHECKS}, on what may write and which files hold that right.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
