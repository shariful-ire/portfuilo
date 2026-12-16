"use client";

import { useEffect, useRef, useState } from "react";
import { buttonStyles } from "@/components/ui/button";

export function ResumeActions({ url }: { url: string | null }) {
  const [open, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (open && !element.open) element.showModal();
    if (!open && element.open) element.close();
  }, [open]);

  if (!url) return null;

  return <>
    <button type="button" className={buttonStyles("secondary")} onClick={() => setOpen(true)}>Resume</button>
    <button type="button" className={buttonStyles("secondary")} onClick={() => setOpen(true)}>CV</button>
    <dialog ref={dialog} aria-labelledby="resume-dialog-title" onClose={() => setOpen(false)} onClick={(event) => { if (event.target === dialog.current) setOpen(false); }} className="m-auto max-h-[92dvh] w-[min(96vw,1000px)] max-w-none rounded-3xl border border-border bg-surface p-0 text-foreground shadow-2xl backdrop:bg-black/75">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4 sm:p-5">
        <h2 id="resume-dialog-title" className="text-xl font-semibold">CV &amp; Resume</h2>
        <div className="flex flex-wrap gap-2">
          <a href={url} download className={buttonStyles()}>Download PDF ↓</a>
          <button type="button" className={buttonStyles("secondary")} onClick={() => setOpen(false)}>Close</button>
        </div>
      </div>
      <iframe title="CV and resume PDF preview" src={`${url}#view=FitH`} className="h-[75dvh] min-h-[420px] w-full bg-white" />
    </dialog>
  </>;
}
