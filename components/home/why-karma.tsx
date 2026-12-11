import { Container, Section } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/utils";

const INK = "#111315";

const BLOCKS = [
  {
    title: "Research-Driven Approach",
    body: "Every engagement starts with research into your communities, competitors and audience, so the work is aimed at real opportunities.",
    art: <ResearchArt />,
    card: "",
  },
  {
    title: "Technology-Powered Workflows",
    body: "We build software for the work that repeats. Our own tools handle discovery, extraction and operations at a scale manual work can’t reach.",
    art: <WorkflowArt />,
    card: "",
  },
  {
    title: "Actionable Intelligence",
    body: "Findings arrive with context and next steps, not raw data dumps. You know what we found and what to do about it.",
    art: <FunnelArt />,
    card: "",
  },
  {
    title: "Scalable Solutions",
    body: "Start with one service and add more as you grow. Services and products work together, so nothing has to be rebuilt.",
    art: <LayersArt />,
    card: "",
  },
];

export function WhyKarma() {
  return (
    <Section aria-labelledby="why-title" className="border-b-2 border-ink bg-ink">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-grid-light" />
      <Container>
        <SectionHeading
          id="why-title"
          invert
          eyebrow="03 / Why Karma Labs"
          title="Built For Businesses That Think"
          accent="Beyond Traditional Marketing."
          description="Agencies sell activity. We combine research, execution and our own software, so every piece of work is informed, repeatable and built to scale."
        />
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {BLOCKS.map((b, i) => (
            <div
              key={b.title}
              className={cn(
                "grid gap-6 rounded-[18px] border-2 border-white/15 bg-ink-2 p-6 text-white transition-[border-color,translate] duration-150 hover:-translate-y-0.5 hover:border-white/40 sm:grid-cols-[180px_1fr] sm:items-center sm:p-7",
                b.card,
              )}
            >
              <div className="relative grid h-32 place-items-center rounded-[14px] border-2 border-ink bg-cream sm:h-full sm:min-h-[150px]">
                <span className="absolute left-3 top-2 font-display text-base text-ink/25">0{i + 1}</span>
                {b.art}
              </div>
              <div>
                <h3 className="text-[clamp(1.3rem,1.15rem+0.5vw,1.55rem)] leading-[1.1] tracking-[-0.03em]">{b.title}</h3>
                <p className="mt-3 text-[0.97rem] leading-relaxed text-white/75">{b.body}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </Section>
  );
}

/* --- Small line artworks, one per idea --------------------------------- */

function ResearchArt() {
  return (
    <svg viewBox="0 0 200 100" className="h-20 w-auto" aria-hidden="true" fill="none">
      <circle cx="70" cy="44" r="28" fill="#F8D2D8" stroke={INK} strokeWidth="3.5" />
      <path d="M90 64l22 22" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <circle cx="62" cy="38" r="5" fill="#D63D52" stroke={INK} strokeWidth="2.5" />
      <circle cx="80" cy="50" r="3.5" fill={INK} />
      <path d="M128 28h46M128 44h32M128 60h40" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M128 28h18" stroke="#D63D52" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function WorkflowArt() {
  return (
    <svg viewBox="0 0 200 100" className="h-20 w-auto" aria-hidden="true" fill="none">
      <path d="M40 30h50v42h50" stroke={INK} strokeWidth="3" />
      <path d="M90 52h70" stroke={INK} strokeWidth="3" strokeDasharray="5 5" />
      {[
        [40, 30],
        [140, 72],
        [160, 52],
      ].map(([x, y]) => (
        <rect key={`${x}${y}`} x={x - 15} y={y - 11} width="30" height="22" rx="6" fill="#FFFDF8" stroke={INK} strokeWidth="3" />
      ))}
      <rect x="74" y="36" width="32" height="32" rx="8" fill="#245CA7" stroke={INK} strokeWidth="3" />
      <path d="M83 52l5 5 9-10" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FunnelArt() {
  const dots = [
    [22, 18], [34, 40], [18, 62], [30, 84], [50, 26], [54, 70], [46, 90], [66, 46],
  ];
  return (
    <svg viewBox="0 0 200 100" className="h-20 w-auto" aria-hidden="true" fill="none">
      {dots.map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y} Q 110 ${y} 136 50`} stroke={INK} strokeOpacity="0.3" strokeWidth="2" />
      ))}
      {dots.map(([x, y]) => (
        <circle key={`d${x}-${y}`} cx={x} cy={y} r="4.5" fill="#FFFDF8" stroke={INK} strokeWidth="2.5" />
      ))}
      <circle cx="140" cy="50" r="16" fill="#FFD454" stroke={INK} strokeWidth="3" />
      <path d="M164 50h24m0 0-8-8m8 8-8 8" stroke={INK} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LayersArt() {
  return (
    <svg viewBox="0 0 200 100" className="h-20 w-auto" aria-hidden="true" fill="none">
      {[
        { y: 72, fill: "#FFFDF8" },
        { y: 52, fill: "#245CA7" },
        { y: 32, fill: "#D63D52" },
      ].map((l) => (
        <path key={l.y} d={`M40 ${l.y} L100 ${l.y - 18} L160 ${l.y} L100 ${l.y + 18} Z`} fill={l.fill} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      ))}
    </svg>
  );
}
