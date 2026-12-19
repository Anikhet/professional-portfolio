"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { Frame } from "@/data/site";

/** Square photo grid with captions; clicking a photo opens it full size. */
export default function FramesGrid({ frames }: { frames: Frame[] }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3">
        {frames.map((f, i) => (
          <li key={f.src}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Open ${f.caption}`}
              className="group block w-full cursor-zoom-in text-left"
            >
              <span className="relative block aspect-square overflow-hidden rounded-lg bg-black">
                <Image
                  src={"thumb" in f && f.thumb ? f.thumb : f.src}
                  alt={f.caption}
                  fill
                  sizes="(min-width: 640px) 230px, 45vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </span>
              <span className="mt-2 block text-sm text-[var(--soft)]">{f.caption}</span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox frames={frames} index={open} onChange={setOpen} />}
    </>
  );
}

/** Full-screen viewer: arrow keys or buttons to move, Escape or a click outside to close. */
function Lightbox({
  frames,
  index,
  onChange,
}: {
  frames: Frame[];
  index: number;
  onChange: (index: number | null) => void;
}) {
  const step = useCallback(
    (delta: number) => onChange((index + delta + frames.length) % frames.length),
    [index, frames.length, onChange],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onChange(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [step, onChange]);

  const frame = frames[index];
  // Planets are specks in the original frame; their tight crop is the better full-size view too.
  const image = "thumb" in frame && frame.thumb ? frame.thumb : frame.src;
  const control = "grid h-10 w-10 place-items-center rounded-full text-white/70 hover:bg-white/10 hover:text-white";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={frame.caption}
      onClick={() => onChange(null)}
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black p-4"
    >
      <button type="button" aria-label="Close" onClick={() => onChange(null)} className={`absolute right-4 top-4 ${control}`}>
        <X className="h-5 w-5" />
      </button>
      <figure onClick={(e) => e.stopPropagation()} className="flex max-h-full flex-col items-center gap-3">
        <div className="relative h-[80vh] w-[92vw] max-w-5xl">
          <Image src={image} alt={frame.caption} fill sizes="92vw" className="object-contain" priority />
        </div>
        <figcaption className="text-sm text-white/70">
          {frame.caption} · {index + 1} / {frames.length}
        </figcaption>
      </figure>
      <button
        type="button"
        aria-label="Previous photo"
        onClick={(e) => {
          e.stopPropagation();
          step(-1);
        }}
        className={`absolute left-3 top-1/2 -translate-y-1/2 ${control}`}
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      <button
        type="button"
        aria-label="Next photo"
        onClick={(e) => {
          e.stopPropagation();
          step(1);
        }}
        className={`absolute right-3 top-1/2 -translate-y-1/2 ${control}`}
      >
        <ChevronRight className="h-6 w-6" />
      </button>
    </div>
  );
}
