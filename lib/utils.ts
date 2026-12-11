import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge needs to know about our custom utilities, otherwise it
 * misreads them: `text-display` and `text-fg` would look like two text
 * colours, and `shadow-nb` like a shadow colour.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["display", "h2", "h3", "lead", "eyebrow"] }],
      "font-family": [{ font: ["display"] }],
      shadow: [{ shadow: ["nb-sm", "nb", "nb-md", "nb-lg"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
