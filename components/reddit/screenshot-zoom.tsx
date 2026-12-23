"use client";

import Image from "next/image";
import { useRef } from "react";
import { Maximize2, X } from "lucide-react";

/**
 * A profile screenshot that opens full size in a dialog when clicked.
 */
export function ScreenshotZoom({
  src,
  width,
  height,
  alt,
  priority = false,
}: {
  src: string;
  width: number;
  height: number;
  alt: string;
  priority?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => dialogRef.current?.showModal()}
        className="group/zoom relative block w-full overflow-hidden rounded-[12px] text-left"
        aria-label={`View full screenshot: ${alt}`}
      >
        <Image
          src={src}
          width={width}
          height={height}
          alt={alt}
          priority={priority}
          sizes="(min-width: 1024px) 680px, 100vw"
          className="h-auto w-full transition-transform duration-300 group-hover/zoom:scale-[1.015]"
        />
        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3 py-1.5 text-xs font-extrabold text-ink opacity-0 shadow-nb-sm transition-opacity group-hover/zoom:opacity-100 group-focus-visible/zoom:opacity-100">
          <Maximize2 className="size-3.5" strokeWidth={2.75} aria-hidden="true" />
          View full size
        </span>
      </button>

      <dialog
        ref={dialogRef}
        aria-label={alt}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="m-auto max-h-[92vh] w-[min(96vw,1280px)] overflow-auto rounded-[18px] border-2 border-ink bg-cream p-3 shadow-[6px_6px_0_0_#111315] backdrop:bg-ink/80 sm:p-4"
      >
        <div className="mb-3 flex items-center justify-between gap-4 px-1">
          <p className="text-sm font-extrabold text-ink">{alt}</p>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink bg-cream hover:bg-white"
            aria-label="Close"
          >
            <X className="size-4" strokeWidth={2.75} aria-hidden="true" />
          </button>
        </div>
        <Image src={src} width={width} height={height} alt="" sizes="96vw" className="h-auto w-full rounded-[10px] border-2 border-ink" />
      </dialog>
    </>
  );
}
