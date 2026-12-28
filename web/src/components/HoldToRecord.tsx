"use client";

import { useEffect, useRef, useState } from "react";
import { MAX_RECORDING_SECONDS } from "@/lib/text";
import { toWav } from "@/lib/wav";
import { MicIcon } from "./icons";

/* The gesture is Bencho's voice note (MIT, Lorenzo Cabra, github.com/cabralorenzo/bencho): hold to record,
   slide left or press Escape to discard, let go to keep. Here the bars are the microphone's own level. */
const CANCEL_PX = 90;
const MIN_MS = 500;
const SAMPLE_MS = 70;
const BARS = 20;

type Take = { stop: (keep: boolean) => void };

export function HoldToRecord({ busy, onTake, onProblem }: { busy: boolean; onTake: (memo: File) => void; onProblem: (words: string) => void }) {
  const [levels, setLevels] = useState<number[] | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [armed, setArmed] = useState(false);
  const held = useRef(false);
  const cancel = useRef(false);
  const startX = useRef(0);
  const take = useRef<Take | null>(null);

  useEffect(() => () => take.current?.stop(false), []);

  async function begin() {
    if (busy || held.current) return;
    held.current = true;
    cancel.current = false;
    setArmed(false);
    let mic: MediaStream;
    try {
      if (!navigator.mediaDevices) throw new Error();
      mic = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      held.current = false;
      onProblem("The microphone isn't available. Allow it for this page, or add a recording as a file.");
      return;
    }
    const off = () => mic.getTracks().forEach((t) => t.stop());
    // The permission prompt takes the pointer away, so the first hold only turns the microphone on.
    if (!held.current) {
      off();
      onProblem("The microphone is allowed now. Hold the button again to record.");
      return;
    }
    const context = new AudioContext();
    const meter = context.createAnalyser();
    context.createMediaStreamSource(mic).connect(meter);
    const wave = new Float32Array(meter.fftSize);
    const recorder = new MediaRecorder(mic);
    const parts: Blob[] = [];
    const from = performance.now();
    recorder.ondataavailable = (e) => { parts.push(e.data); };

    const timer = setInterval(() => {
      const ms = performance.now() - from;
      meter.getFloatTimeDomainData(wave);
      const loudness = Math.min(1, Math.sqrt(wave.reduce((sum, v) => sum + v * v, 0) / wave.length) * 6);
      setLevels((old) => [...(old ?? []), loudness].slice(-BARS));
      setSeconds(Math.floor(ms / 1000));
      if (ms >= MAX_RECORDING_SECONDS * 1000) take.current?.stop(true);
    }, SAMPLE_MS);

    take.current = {
      stop(keep) {
        take.current = null;
        held.current = false;
        clearInterval(timer);
        setLevels(null);
        const long = performance.now() - from >= MIN_MS;
        recorder.onstop = async () => {
          off();
          void context.close();
          if (!keep) return;
          if (!long) return onProblem("Keep holding while you talk, then let go.");
          try {
            onTake(await toWav(new Blob(parts, { type: recorder.mimeType })));
          } catch {
            onProblem("That recording couldn't be read. Try again, or add it as a file.");
          }
        };
        recorder.stop();
      },
    };
    setSeconds(0);
    setLevels([]);
    recorder.start();
  }

  function end(keep: boolean) {
    if (take.current) take.current.stop(keep);
    else held.current = false;
  }

  const recording = levels !== null;
  return (
    <button
      type="button"
      disabled={busy}
      aria-label={recording ? "Recording. Let go to draft from it, Escape to discard." : "Hold to record a voice memo"}
      className={`t-press relative flex h-9 w-40 shrink-0 max-sm:w-32 touch-none select-none items-center justify-center gap-2 overflow-hidden rounded-control px-3 max-sm:px-2 text-small disabled:opacity-50 ${recording ? "bg-control text-bone" : "text-muted hover:bg-lifted hover:text-bone"}`}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        startX.current = e.clientX;
        void begin();
      }}
      onPointerMove={(e) => {
        cancel.current = startX.current - e.clientX >= CANCEL_PX;
        if (recording && cancel.current !== armed) setArmed(cancel.current);
      }}
      onPointerUp={() => end(!cancel.current)}
      onPointerCancel={() => end(false)}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        // ⌘Return belongs to Approve.
        if (e.metaKey || e.ctrlKey) return;
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          void begin();
        } else if (e.key === "Escape") end(false);
      }}
      onKeyUp={(e) => { if (e.key === " " || e.key === "Enter") end(true); }}
      onBlur={() => end(false)}
    >
      {recording ? (
        <>
          <span className="w-8 text-left font-mono text-small tabular-nums text-bone">0:{String(seconds).padStart(2, "0")}</span>
          {armed ? (
            <span className="flex-1 text-small text-bone">Let go to discard</span>
          ) : (
            <span className="flex h-5 flex-1 items-center justify-end gap-0.5" aria-hidden="true">
              {levels.map((l, i) => <i key={i} className="w-0.5 rounded-full bg-bone" style={{ height: `${Math.max(2, l * 20)}px` }} />)}
            </span>
          )}
        </>
      ) : (
        <><MicIcon /><span className="whitespace-nowrap">Hold to record</span></>
      )}
    </button>
  );
}
