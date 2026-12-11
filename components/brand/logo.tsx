import Image from "next/image";
import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";
import logo from "./karma-labs-logo.png";
import face from "./karma-labs-face.png";

/*
 * Brand assets come from the Karma Labs mascot logo (the scientist with a
 * red and a blue flask). The source file is small (95×100 px), so the
 * logo is only ever shown at small sizes.
 *
 * To use a higher-resolution logo, replace the PNGs in this folder
 * (keep the file names) and the whole site picks it up.
 */

/** The full logo tile. */
export function LogoTile({ className }: { className?: string }) {
  return (
    <span className={cn("relative block size-12 shrink-0 overflow-hidden rounded-[11px] border-2 border-ink bg-cream", className)}>
      <Image src={logo} alt="" fill unoptimized priority sizes="48px" className="object-cover" />
    </span>
  );
}

/** The mascot's face, for avatars. */
export function MascotFace({ className }: { className?: string }) {
  return (
    <span
      className={cn("relative block size-6 shrink-0 overflow-hidden rounded-full border-[1.5px] border-ink bg-cream", className)}
    >
      <Image src={face} alt="" fill unoptimized sizes="32px" className="object-cover" />
    </span>
  );
}

/**
 * A tiny lab glyph for product UI chrome: the logo's red/blue split
 * background with a flask. Crisp at any size, unlike the raster logo.
 */
export function LabMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-5 shrink-0 place-items-center rounded-[5px] border-[1.5px] border-ink bg-[linear-gradient(90deg,#D63D52_50%,#245CA7_50%)]",
        className,
      )}
    >
      <FlaskConical className="size-[62%] text-white" strokeWidth={2.5} />
    </span>
  );
}

/** Logo tile + wordmark, laid out like the original site's header. */
export function Logo({ className, inverted = false }: { className?: string; inverted?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <LogoTile />
      <span className="leading-none">
        <span
          className={cn(
            "block font-display text-[1.2rem] uppercase tracking-[-0.01em]",
            inverted ? "text-white" : "text-ink",
          )}
        >
          Karma Labs
        </span>
        <span className={cn("mt-1 block text-[0.6rem] font-black uppercase tracking-[0.16em]", inverted ? "text-yellow" : "text-blue")}>
          Community growth lab
        </span>
      </span>
    </span>
  );
}
