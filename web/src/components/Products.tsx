"use client";

import { useEffect, useRef, useState } from "react";
import { PRODUCTS } from "@/lib/facts";
import recorded from "@/lib/recorded.json";
import { CALLS, type Tool } from "@/lib/steps";
import { LANGUAGES, proseLines, type LangCode } from "@/lib/text";
import { PlayIcon, StopIcon } from "./icons";
import { Reveal } from "./Reveal";

const ROUTES = { auto: "Marrow sorts it, and you can undo that", review: "It waits for you", snooze: "Marrow leaves it alone" };
const ODDS = [["chore", "A chore"], ["review", "Needs you"], ["ignore", "Leave it"]] as const;

/** Plays one sound at a time. `playing` is the address of the sound, so any button can tell whether it is its own. */
function usePlayer() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState("");
  useEffect(() => () => audio.current?.pause(), []);
  function toggle(src: string) {
    audio.current?.pause();
    if (playing === src) return setPlaying("");
    const next = new Audio(src);
    const over = () => { if (audio.current === next) setPlaying(""); };
    next.onended = over;
    audio.current = next;
    setPlaying(src);
    next.play().catch(over);
  }
  return { playing, toggle };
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
        {children && <div className="mt-6">{children}</div>}
        <p className="mt-auto flex flex-wrap gap-x-4 pt-6 font-mono text-[12px] text-muted"><span>{path}</span>{model && <span>{model}</span>}</p>
      </article>
    </Reveal>
  );
}

const step = (tool: Tool) => recorded.run.steps.find((s) => s.tool === tool)!;
const WROTE = proseLines(recorded.run.body).find((l) => l.kind === "item")!.text;
/** What this product made in the recorded run at the top of the page. */
const Result = ({ children }: { children: React.ReactNode }) => <p className="text-pretty text-title">{children}</p>;

export function Products() {
  const [lang, setLang] = useState<LangCode>("hi-IN");
  const [picked, setPicked] = useState(0);
  const { playing, toggle } = usePlayer();
  const language = LANGUAGES.find((l) => l.code === lang)!;
  const voice = `/voices/${lang}.m4a`;
  const memo = "/voice-memo.m4a";
  const file = recorded.files[picked];
  const button = "t-press flex h-10 items-center gap-2 rounded-control bg-control px-4 hover:bg-control-hover";

  return (
    <section aria-labelledby="products-title" className="mx-auto max-w-[1360px] px-6 pb-32 pt-32 max-sm:px-4 max-sm:py-20">
      <Reveal className="grid grid-cols-[minmax(0,1fr)_minmax(0,28em)] items-end gap-x-12 gap-y-4 max-lg:grid-cols-1">
        <h2 id="products-title" className="text-balance font-display text-display font-semibold">Seven Sarvam products, one draft</h2>
        <p className="text-pretty text-muted">Times are medians of 5 to 11 calls from a Mac on 27 December 2026. The sounds, translations and odds on these cards were recorded the same day.</p>
      </Reveal>

      <div onPointerMove={light} className="group/grid mt-10 grid grid-cols-12 gap-4">
        <Card name="Translate" span="col-span-7 max-lg:col-span-12">
          <div className="flex min-h-32 items-center max-sm:min-h-40">
            <p key={lang} lang={lang} className="t-page text-pretty text-[28px] font-medium leading-10 max-sm:text-title">{recorded.lines[lang]}</p>
          </div>
          <div role="group" aria-label="Language" className="mt-6 flex flex-wrap gap-1">
            {LANGUAGES.map((l) => (
              <button key={l.code} type="button" aria-pressed={l.code === lang} aria-label={l.name} onClick={() => setLang(l.code)} className={`t-press h-9 rounded-control px-3 ${l.code === lang ? "bg-control text-bone" : "text-muted hover:bg-control/60 hover:text-bone"}`}>
                <span lang={l.code}>{l.own}</span>
              </button>
            ))}
          </div>
        </Card>

        <Card name="Bulbul" span="col-span-5 max-lg:col-span-12" delay={0.08}>
          <p key={lang} lang={lang} className="t-page truncate py-3 font-display text-[88px] font-semibold leading-[120px] max-sm:text-[64px] max-sm:leading-[88px]">{language.own}</p>
          <button type="button" onClick={() => toggle(voice)} className={`${button} mt-4 w-full justify-center`}>
            {playing === voice ? <StopIcon /> : <PlayIcon />}{playing === voice ? "Stop" : `Listen in ${language.name}`}
          </button>
        </Card>

        <Card name="Sarvam 105B" span="col-span-4 max-lg:col-span-6 max-md:col-span-12"><Result>{WROTE}</Result></Card>
        <Card name="Document AI" span="col-span-4 max-lg:col-span-6 max-md:col-span-12" delay={0.08}><Result>{step("Document AI").words} from a one-page PDF</Result></Card>
        <Card name="Token Factory" span="col-span-4 max-lg:col-span-12" delay={0.16}><Result>{recorded.run.title}</Result></Card>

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
            <span aria-hidden="true" className="flex h-16 min-w-0 flex-1 items-center gap-[3px]">
              {recorded.memo.bars.map((bar, i) => <i key={i} className={`min-w-0 flex-1 rounded-full transition-colors duration-300 ${playing === memo ? "bg-bone" : "bg-dash"}`} style={{ height: `${Math.max(6, bar * 100)}%` }} />)}
            </span>
          </div>
          <blockquote className="mt-6 text-pretty text-title">{recorded.memo.text}</blockquote>
          <p className="mt-2 text-small text-muted">A sample memo, spoken by Bulbul</p>
        </Card>
      </div>
    </section>
  );
}
