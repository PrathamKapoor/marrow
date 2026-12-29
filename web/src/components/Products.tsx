"use client";

import { useEffect, useRef, useState } from "react";
import { PRODUCTS } from "@/lib/facts";
import recorded from "@/lib/recorded.json";
import { CALLS, type Tool } from "@/lib/steps";
import { LANGUAGES, proseLines, type LangCode } from "@/lib/text";
import { FileIcon, PlayIcon, StopIcon } from "./icons";
import { Light } from "./Light";
import { Reveal } from "./Reveal";

const ROUTES = { auto: "Marrow sorts it, and you can undo that", review: "It waits for you", snooze: "Marrow leaves it alone" };
const ODDS = [["chore", "A chore"], ["review", "Needs you"], ["ignore", "Leave it"]] as const;

/** Plays one sound at a time. `playing` is the address of the sound, so any button can tell whether it is its own. `heard` runs from 0 to 1. */
function usePlayer() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState("");
  const [heard, setHeard] = useState(0);
  useEffect(() => () => audio.current?.pause(), []);
  function toggle(src: string) {
    audio.current?.pause();
    if (playing === src) return setPlaying("");
    const next = new Audio(src);
    const over = () => { if (audio.current === next) setPlaying(""); };
    next.onended = over;
    next.ontimeupdate = () => { if (audio.current === next) setHeard(next.currentTime / next.duration || 0); };
    audio.current = next;
    setPlaying(src);
    setHeard(0);
    next.play().catch(over);
  }
  return { playing, heard, toggle };
}

/** The light on a card's border follows the pointer across the whole grid. */
function light(e: React.PointerEvent<HTMLElement>) {
  for (const card of e.currentTarget.querySelectorAll<HTMLElement>(".spot")) {
    const box = card.getBoundingClientRect();
    card.style.setProperty("--x", `${e.clientX - box.left}px`);
    card.style.setProperty("--y", `${e.clientY - box.top}px`);
  }
}

function Card({ name, span, delay = 0, children }: { name: Tool; span: string; delay?: number; children?: React.ReactNode }) {
  const { median, runs } = recorded.latency[name];
  const [path, model] = CALLS[name].split(", ");
  return (
    <Reveal className={span} delay={delay}>
      <article className="spot relative flex h-full flex-col rounded-[16px] bg-surface p-6 max-sm:p-4">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-display text-heading font-semibold">{name === "Translate" ? "Sarvam Translate" : name}</h3>
          <p className="shrink-0 text-right" title={`Median of ${runs} calls`}><span className="font-display text-heading font-semibold tabular-nums">{median.toLocaleString("en-IN")}</span> <span className="text-small text-muted">ms</span></p>
        </div>
        <p className="mt-1 text-pretty text-muted">{PRODUCTS[name]}</p>
        {children && <div className="mt-auto pt-6">{children}</div>}
        <p className="flex flex-wrap gap-x-4 pt-6 font-mono text-[12px] text-muted"><span>{path}</span>{model && <span>{model}</span>}</p>
      </article>
    </Reveal>
  );
}

const step = (tool: Tool) => recorded.run.steps.find((s) => s.tool === tool)!;
const WROTE = proseLines(recorded.run.body).filter((l) => l.kind === "item").slice(0, 4);
/** The middle row shows what each product made in the recorded run at the top of the page. */
const FIGURE = "h-48 overflow-hidden rounded-panel";

export function Products() {
  const [lang, setLang] = useState<LangCode>("hi-IN");
  const [picked, setPicked] = useState(0);
  const { playing, heard, toggle } = usePlayer();
  const language = LANGUAGES.find((l) => l.code === lang)!;
  const voice = `/voices/${lang}.m4a`;
  const memo = "/voice-memo.m4a";
  const file = recorded.files[picked];

  return (
    <section aria-labelledby="products-title" className="mx-auto max-w-[1360px] px-6 pb-32 pt-32 max-sm:px-4 max-sm:py-20">
      <Reveal className="grid grid-cols-[minmax(0,1fr)_minmax(0,28em)] items-end gap-x-12 gap-y-4 max-lg:grid-cols-1">
        <h2 id="products-title" className="text-balance font-display text-display font-semibold">Seven Sarvam products, one draft</h2>
        <p className="text-pretty text-muted">Times are medians of 5 to 11 calls from a Mac on 27 December 2026. The sounds, translations and odds on these cards were recorded the same day.</p>
      </Reveal>

      <div onPointerMove={light} className="group/grid mt-10 grid grid-cols-12 gap-4">
        <Card name="Translate" span="col-span-7 max-lg:col-span-12">
          <div className="flex min-h-44 items-center">
            <p key={lang} lang={lang} className="t-page text-pretty text-[36px] font-medium leading-[52px] max-sm:text-[24px] max-sm:leading-9">{recorded.lines[lang]}</p>
          </div>
          <div role="group" aria-label="Language" className="-mx-2.5 mt-6 flex flex-wrap">
            {LANGUAGES.map((l) => (
              <button key={l.code} type="button" aria-pressed={l.code === lang} aria-label={l.name} onClick={() => setLang(l.code)} className={`t-press h-9 rounded-control px-2.5 ${l.code === lang ? "bg-control text-bone" : "text-muted hover:bg-control/60 hover:text-bone"}`}>
                <span lang={l.code}>{l.own}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card name="Bulbul" span="col-span-5 max-lg:col-span-12" delay={0.08}>
          <p key={lang} lang={lang} className="t-page truncate py-3 font-display text-[88px] font-semibold leading-[120px] max-sm:text-[64px] max-sm:leading-[88px]">{language.own}</p>
          <div className="relative isolate -mx-[23px] grid h-32 place-items-center overflow-hidden max-sm:-mx-[15px]">
            <Light center={[-2.1, -8.88]} radius={9} width={0.8} silk={0.45} speed={playing === voice ? 8 : 1} className="mask-y-from-75%" />
            <button type="button" onClick={() => toggle(voice)} className="t-press flex h-12 min-w-48 items-center justify-center gap-2 rounded-control bg-canvas px-6 hover:bg-lifted">
              {playing === voice ? <StopIcon /> : <PlayIcon />}{playing === voice ? "Stop" : `Listen in ${language.name}`}
            </button>
          </div>
        </Card>

        <Card name="Sarvam 105B" span="col-span-4 max-lg:col-span-6 max-md:col-span-12">
          <ol className={`${FIGURE} fade-end space-y-2`}>
            {WROTE.map((l) => <li key={l.text} className="flex gap-3"><span className="w-4 shrink-0 tabular-nums text-muted">{"marker" in l && l.marker}</span><span className="line-clamp-2">{l.text}</span></li>)}
          </ol>
        </Card>
        <Card name="Document AI" span="col-span-4 max-lg:col-span-6 max-md:col-span-12" delay={0.08}>
          <div className={`${FIGURE} relative bg-lifted`}>
            <img src="/circular-page.webp" alt="The sample circular, a one-page PDF" width={960} height={667} loading="lazy" className="absolute left-8 top-6 w-[112%] max-w-none -rotate-3 rounded-badge bg-bone shadow-[0_16px_32px_-8px_#0c0a0a]" />
            <p className="absolute bottom-3 left-3 rounded-control bg-canvas px-3 py-1.5 text-small">{step("Document AI").words}</p>
          </div>
        </Card>
        <Card name="Token Factory" span="col-span-4 max-lg:col-span-12" delay={0.16}>
          <div className={`${FIGURE} flex flex-col justify-center gap-4 border border-line bg-canvas px-5`}>
            <p className="flex items-center gap-2 font-mono text-small text-muted"><FileIcon />{recorded.run.steps[0].input}</p>
            <p className="border-l-2 border-blood pl-4 text-pretty text-title font-medium">{recorded.run.title}</p>
          </div>
        </Card>

        <Card name="Prism" span="col-span-5 max-lg:col-span-12">
          <div role="group" aria-label="File" className="space-y-1">
            {recorded.files.map((f, i) => (
              <button key={f.name} type="button" aria-pressed={i === picked} onClick={() => setPicked(i)} className={`t-press block h-9 w-full rounded-control px-3 text-left font-mono text-small ${i === picked ? "bg-control text-bone" : "text-muted hover:bg-control/60 hover:text-bone"}`}>{f.name}</button>
            ))}
          </div>
          <dl className="mt-6 space-y-2 text-small">
            {ODDS.map(([key, label]) => (
              <div key={key} className="grid grid-cols-[72px_1fr_40px] items-center gap-3">
                <dt className="text-muted">{label}</dt>
                <dd aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-control"><span className="t-bar block h-full origin-left rounded-full bg-bone" style={{ transform: `scaleX(${file.odds[key]})` }} /></dd>
                <dd className="text-right tabular-nums">{Math.floor(file.odds[key] * 100)}%</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4">{ROUTES[file.route as keyof typeof ROUTES]}</p>
        </Card>

        <Card name="Saaras" span="col-span-7 max-lg:col-span-12" delay={0.08}>
          <div className="flex items-center gap-4">
            <button type="button" aria-label={playing === memo ? "Stop the memo" : "Play the memo"} onClick={() => toggle(memo)} className="t-press grid size-12 shrink-0 place-items-center rounded-full bg-control hover:bg-control-hover">{playing === memo ? <StopIcon /> : <PlayIcon />}</button>
            <span aria-hidden="true" className="flex h-28 min-w-0 flex-1 items-center gap-[3px]">
              {recorded.memo.bars.map((bar, i) => <i key={i} className={`min-w-0 flex-1 rounded-full transition-colors duration-300 ${playing === memo && i <= heard * recorded.memo.bars.length ? "bg-bone" : "bg-dash"}`} style={{ height: `${Math.max(6, bar * 100)}%` }} />)}
            </span>
          </div>
          <blockquote className="mt-6 text-pretty text-title">{recorded.memo.text}</blockquote>
          <p className="mt-2 text-small text-muted">A sample memo, spoken by Bulbul</p>
        </Card>
      </div>
    </section>
  );
}
