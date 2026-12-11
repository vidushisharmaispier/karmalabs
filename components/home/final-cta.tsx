import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

const INK = "#111315";

/** A chunky Erlenmeyer flask, drawn after the mascot logo's flasks. */
function Flask({ liquid, className }: { liquid: string; className?: string }) {
  return (
    <svg viewBox="0 -34 120 182" fill="none" aria-hidden="true" className={className}>
      <circle cx="56" cy="-6" r="6" fill="#FFFDF8" stroke={INK} strokeWidth="3" />
      <circle cx="70" cy="-24" r="4" fill="#FFFDF8" stroke={INK} strokeWidth="3" />
      <circle cx="62" cy="8" r="3" fill="#FFFDF8" stroke={INK} strokeWidth="2.5" />
      <path d="M50 18 V58 L16 132 Q12 144 26 144 H94 Q108 144 104 132 L70 58 V18 Z" fill="#FFFDF8" />
      <path d="M32.5 96 Q46 89 60 96 T87.5 96 L104 132 Q108 144 94 144 H26 Q12 144 16 132 Z" fill={liquid} />
      <path d="M32.5 96 Q46 89 60 96 T87.5 96" stroke={INK} strokeWidth="3" />
      <path d="M50 18 V58 L16 132 Q12 144 26 144 H94 Q108 144 104 132 L70 58 V18" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <rect x="43" y="8" width="34" height="11" rx="3" fill="#FFFDF8" stroke={INK} strokeWidth="4" />
      <path d="M58 30 V60 L36 108" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" opacity="0.9" />
      <circle cx="44" cy="124" r="5" fill="#FFFFFF" fillOpacity="0.7" />
      <circle cx="76" cy="114" r="3.5" fill="#FFFFFF" fillOpacity="0.7" />
    </svg>
  );
}

/** Full-width red closing section, like the original site's contact block. */
export function FinalCTA({
  title = "Ready To Build Your Next Growth System?",
  description = "Tell us what you’re building. Let’s find the right solution for your business.",
  primary = { label: "Explore Solutions", href: "/solutions" },
  secondary = { label: "Contact Us", href: "/contact" },
  tone = "dark",
}: {
  title?: string;
  description?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  /** "light" for pages that already have a dark block nearby. */
  tone?: "dark" | "light";
}) {
  const dark = tone === "dark";
  return (
    <section className="relative isolate bg-paper py-20 md:py-28" aria-labelledby="final-cta-title">
      <Container>
        <div
          className={`relative overflow-hidden rounded-[22px] border-2 border-ink shadow-[6px_6px_0_0_#D63D52] ${dark ? "bg-ink text-white" : "bg-cream text-ink"}`}
        >
          <div aria-hidden="true" className={`absolute inset-0 ${dark ? "bg-grid-light" : "bg-grid-ink"}`} />
          <div className="relative grid items-center gap-10 p-8 sm:p-12 lg:grid-cols-12 lg:p-16">
            <div className="lg:col-span-7">
              <p className={`text-eyebrow ${dark ? "text-yellow" : "text-red"}`}>Ready to start?</p>
              <h2 id="final-cta-title" className={`mt-5 text-h2 ${dark ? "text-white" : "text-ink"}`}>
                {title}
              </h2>
              <p className={`mt-5 max-w-lg text-lead ${dark ? "text-white/80" : "text-muted"}`}>{description}</p>
              <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href={primary.href} size="lg" arrow className={dark ? "shadow-[3px_3px_0_0_#FFFDF8] hover:shadow-[4px_4px_0_0_#FFFDF8]" : undefined}>
                  {primary.label}
                </ButtonLink>
                <ButtonLink href={secondary.href} variant="secondary" size="lg" className={dark ? "shadow-none hover:shadow-[4px_4px_0_0_#D63D52]" : undefined}>
                  {secondary.label}
                </ButtonLink>
              </div>
            </div>

            <div aria-hidden="true" className="relative hidden lg:col-span-5 lg:block">
              <div className="relative mx-auto flex h-[300px] max-w-[360px] items-end justify-center gap-2 overflow-hidden rounded-[16px] border-2 border-ink bg-blue px-6 pb-6">
                <div className="absolute inset-0 bg-grid-light" />
                <Flask liquid="#D63D52" className="relative h-52 w-auto -rotate-[10deg] [filter:drop-shadow(4px_4px_0_#111315)]" />
                <Flask liquid="#FFD454" className="relative -ml-6 h-60 w-auto rotate-[9deg] [filter:drop-shadow(4px_4px_0_#111315)]" />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
