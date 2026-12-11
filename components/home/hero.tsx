import { Container } from "@/components/ui/container";
import { Mark } from "@/components/ui/section-heading";
import { ServiceVisual } from "@/components/mockups/service-visual";
import { HERO_TEXT, HeroActions, HeroSticker } from "./hero-parts";

const PLATFORMS = [
  { name: "Reddit", dot: "bg-red" },
  { name: "Quora", dot: "bg-yellow" },
  { name: "Chrome Web Store", dot: "bg-yellow" },
  { name: "Telegram", dot: "bg-blue" },
];

/**
 * Centred hero: headline, copy and actions, then a stage with three live
 * product screens (community, intelligence, automation) that rise into view
 * from the section's bottom edge.
 */
export function Hero() {
  return (
    <section id="home" className="relative isolate overflow-hidden border-b-2 border-ink pt-32 sm:pt-36 lg:pt-44">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-grid-ink [mask-image:linear-gradient(to_bottom,#000_40%,transparent_85%)]"
      />

      <Container className="flex flex-col items-center text-center">
        <div className="animate-rise">
          <HeroSticker />
        </div>

        <h1
          style={{ animationDelay: "60ms" }}
          className="animate-rise mt-8 max-w-[18ch] text-[clamp(2.4rem,0.9rem+4.4vw,4.6rem)] leading-[1.06] tracking-[-0.035em] text-ink sm:max-w-none"
        >
          Your Growth Starts Inside
          <br className="hidden sm:block" /> The{" "}
          <Mark tone="blue" className="mt-[0.12em] shadow-[4px_4px_0_0_#111315]">
            Community.
          </Mark>
        </h1>

        <p
          style={{ animationDelay: "120ms" }}
          className="animate-rise mt-7 max-w-[40rem] text-[clamp(1.05rem,1rem+0.3vw,1.18rem)] leading-[1.7] text-[#46494a]"
        >
          {HERO_TEXT}
        </p>

        <div style={{ animationDelay: "180ms" }} className="animate-rise mt-9 w-full sm:w-auto">
          <HeroActions className="justify-center" />
        </div>

        <ul
          style={{ animationDelay: "240ms" }}
          aria-label="Platforms we work on"
          className="animate-rise mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-bold text-ink/75"
        >
          {PLATFORMS.map((p) => (
            <li key={p.name} className="flex items-center gap-2">
              <span aria-hidden="true" className={`size-2.5 rotate-45 border-[1.5px] border-ink ${p.dot}`} />
              {p.name}
            </li>
          ))}
        </ul>
      </Container>

      {/* Product stage */}
      <Container className="mt-14 lg:mt-16">
        <div
          style={{ animationDelay: "300ms" }}
          className="animate-rise relative h-[360px] overflow-hidden rounded-t-[20px] border-2 border-b-0 border-ink bg-blue-soft sm:h-[400px] lg:h-[430px]"
        >
          <div aria-hidden="true" className="absolute inset-0 bg-dots opacity-60" />
          <div className="relative mx-auto grid max-w-[1120px] items-start gap-6 px-5 pt-8 sm:px-8 lg:grid-cols-3 lg:pt-10">
            <div className="hidden lg:block lg:pt-12">
              <ServiceVisual id="intel" />
            </div>
            <div className="mx-auto w-full max-w-[460px]">
              <ServiceVisual id="thread" />
            </div>
            <div className="hidden lg:block lg:pt-12">
              <ServiceVisual id="tg-ads" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
