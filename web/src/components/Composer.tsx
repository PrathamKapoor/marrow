"use client";

import { useRef, useState } from "react";
import { MAX_PROMPT } from "@/lib/text";
import { HoldToRecord } from "./HoldToRecord";
import { ClipIcon, CloseIcon, FileIcon, SendIcon } from "./icons";
import type { Marrow } from "./useMarrow";

const ACCEPT = ".pdf,.png,.jpg,.jpeg,.tif,.tiff,.wav,.mp3,.m4a,.txt,.md,.csv,.zip,.dmg,.pkg,.docx,.xlsx";

const MODELS = [{ id: "105b", name: "105B" }, { id: "deepseek", name: "DeepSeek" }] as const;

export function Composer({ marrow, file, setFile }: { marrow: Marrow; file: File | null; setFile: (file: File | null) => void }) {
  const [text, setText] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const { busy, model, notice } = marrow;
  const ready = !busy && !!(text.trim() || file);

  function submit() {
    if (!ready || !marrow.send({ text: text.trim(), file })) return;
    setText("");
    setFile(null);
  }

  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 place-items-center overflow-y-auto px-6 py-10 max-sm:px-4">
    <form className="t-page w-full max-w-[600px]" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      <h3 className="font-display text-[40px] font-semibold leading-[44px] tracking-[-0.01em]">What are you putting off?</h3>
      <p className="mb-6 mt-3 text-pretty text-muted">Type it, say it, or drop the file here. The draft waits in your queue until you approve it.</p>
      <div className="rounded-panel border border-control bg-canvas transition-colors focus-within:border-control-hover">
        {file && (
          <div className="flex items-center gap-2 px-3 pt-3">
            <span className="flex min-w-0 items-center gap-2 rounded-control bg-lifted py-1 pl-3 pr-1 text-small">
              <FileIcon className="text-muted" />
              <span className="line-clamp-1 break-all">{file.name}</span>
              <button type="button" aria-label={`Remove ${file.name}`} onClick={() => setFile(null)} className="t-press grid size-6 place-items-center rounded-badge text-muted hover:bg-control hover:text-bone"><CloseIcon /></button>
            </span>
            {!text.trim() && <span className="text-small text-muted max-sm:hidden">With no message, Pulse decides what it needs</span>}
          </div>
        )}
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
            e.preventDefault();
            submit();
          }}
          maxLength={MAX_PROMPT}
          rows={3}
          aria-label="What are you putting off?"
          placeholder={"Ask my landlord to fix the kitchen tap"}
          className="block field-sizing-content max-h-52 min-h-24 w-full resize-none bg-transparent px-4 pb-1 pt-3 outline-none placeholder:text-muted"
        />
        <div className="flex items-center gap-1 p-2">
          <button type="button" aria-label="Attach a file" title="Attach a file" onClick={() => picker.current?.click()} className="t-press grid size-9 place-items-center rounded-control text-muted hover:bg-lifted hover:text-bone"><ClipIcon /></button>
          <input
            ref={picker}
            type="file"
            accept={ACCEPT}
            aria-label="Choose a file"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) setFile(e.target.files[0]);
              // So the same file can be picked again.
              e.target.value = "";
            }}
          />
          <HoldToRecord busy={busy} onTake={(memo) => marrow.send({ text: "", file: memo })} onProblem={marrow.say} />
          <span className="flex-1" />
          <div role="group" aria-label="Model that writes" className="mr-1 flex rounded-control bg-surface p-0.5 text-small">
            {MODELS.map((m) => (
              <button key={m.id} type="button" aria-pressed={model === m.id} onClick={() => marrow.setModel(m.id)} className={`t-press h-8 rounded-badge px-3 max-sm:px-2 ${model === m.id ? "bg-control text-bone" : "text-muted hover:text-bone"}`}>{m.name}</button>
            ))}
          </div>
          <button type="submit" aria-label="Send" disabled={!ready} className="t-press grid size-9 place-items-center rounded-control bg-bone text-canvas hover:bg-white disabled:bg-control disabled:text-muted"><SendIcon /></button>
        </div>
      </div>
      <p role="alert" className="mt-3 min-h-5 text-small text-amber">{notice}</p>
    </form>
    </div>
  );
}
