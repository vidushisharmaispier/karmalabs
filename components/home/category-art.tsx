import type { CategoryId } from "@/data/services";
import { cn } from "@/lib/utils";

/**
 * One piece of flat, ink-outlined artwork per pillar:
 * community = members around a brand node (red),
 * intelligence = a dot matrix being scanned for signal (blue),
 * automation = a pipeline with work moving through it (yellow).
 */
export function CategoryArt({ id, className }: { id: CategoryId; className?: string }) {
  return (
    <div aria-hidden="true" className={cn("relative h-full w-full overflow-hidden", className)}>
      {id === "community" && <CommunityArt />}
      {id === "intelligence" && <IntelligenceArt />}
      {id === "automation" && <AutomationArt />}
    </div>
  );
}

const INK = "#111315";

function CommunityArt() {
  return (
    <svg
      viewBox="70 30 680 295"
      className="h-full w-full overflow-visible"
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Animated connection lines */}
      <path
        className="ca-wave"
        d="M250 114 C310 55 382 69 442 112 M305 235 C360 258 380 220 418 225"
        fill="none"
        stroke="#ba7886"
        strokeWidth="1.5"
        opacity="0.28"
      />

      {/* Floating white dot */}
      <g className="ca-spark">
        <circle cx="419" cy="69" r="5" fill="#faf9f3" stroke="#161819" strokeWidth="2" />
      </g>

      {/* Floating yellow dot */}
      <g className="ca-spark ca-spark2">
        <circle cx="655" cy="259" r="7" fill="#ffd35c" stroke="#161819" strokeWidth="2" />
      </g>

      {/* Floating decorative symbols */}
      <g className="ca-spark ca-spark2" stroke="#161819" strokeWidth="2" strokeLinecap="round">
        <path d="M116 177v14 M109 184h14" opacity="0.65" />
      </g>

      <g className="ca-spark" stroke="#bd4359" strokeWidth="2" strokeLinecap="round">
        <path d="M701 112v12 M695 118h12" />
      </g>

      {/* CARD 1: Reddit-style post */}
      <g className="ca-appear">
        <g className="ca-float ca-f1">
          <g className="ca-cardface">
            <rect x="177" y="76" width="185" height="92" rx="17" fill="#151718" />
            <rect x="172" y="70" width="185" height="92" rx="16" fill="#fcfaf4" stroke="#151718" strokeWidth="3" />
            <g className="ca-badge-pop">
              <rect x="185" y="84" width="38" height="19" rx="6" fill="#df4057" stroke="#151718" strokeWidth="2" />
              <path d="M195 97l5-8 5 8z" fill="#ffffff" />
              <path d="M210 92h6" stroke="white" strokeWidth="3" strokeLinecap="round" />
            </g>
            <rect x="232" y="87" width="62" height="13" rx="7" fill="#f5ced5" stroke="#151718" strokeWidth="2" />
            <rect x="186" y="115" width="150" height="7" rx="3.5" fill="#151718" />
            <rect className="ca-line" x="186" y="129" width="119" height="6" rx="3" fill="#989996" />
            <rect className="ca-line ca-line2" x="186" y="142" width="91" height="6" rx="3" fill="#b9bbb5" />
          </g>
        </g>
      </g>

      {/* CARD 2: Yellow conversation bubble */}
      <g className="ca-appear ca-a2">
        <g className="ca-float ca-f2">
          <g className="ca-cardface">
            <rect x="479" y="82" width="160" height="66" rx="16" fill="#151718" />
            <path d="M505 138l-10 22 28-18" fill="#ffd65e" stroke="#151718" strokeWidth="3" strokeLinejoin="round" />
            <rect x="474" y="77" width="160" height="66" rx="15" fill="#ffd65e" stroke="#151718" strokeWidth="3" />
            <circle className="ca-status" cx="495" cy="97" r="8" fill="none" stroke="#df4057" strokeWidth="2" />
            <circle cx="495" cy="97" r="7" fill="#df4057" stroke="#151718" strokeWidth="2" />
            <rect x="510" y="94" width="61" height="7" rx="3.5" fill="#151718" />
            <rect x="490" y="112" width="124" height="6" rx="3" fill="#806a27" />
            <rect className="ca-line ca-line2" x="490" y="124" width="90" height="6" rx="3" fill="#ac8f36" />
          </g>
        </g>
      </g>

      {/* CARD 3: Small reply */}
      <g className="ca-appear ca-a3">
        <g className="ca-float ca-f3">
          <g className="ca-cardface">
            <rect x="198" y="206" width="156" height="59" rx="17" fill="#151718" />
            <path d="M307 257l14 15 7-15" fill="#fcfaf4" stroke="#151718" strokeWidth="3" strokeLinejoin="round" />
            <rect x="193" y="201" width="156" height="59" rx="16" fill="#fcfaf4" stroke="#151718" strokeWidth="3" />
            <circle className="ca-status" cx="215" cy="229" r="8" fill="none" stroke="#69cfa6" strokeWidth="2" />
            <circle cx="215" cy="229" r="8" fill="#7dd5ad" stroke="#151718" strokeWidth="2.5" />
            <rect x="231" y="220" width="97" height="7" rx="3.5" fill="#151718" />
            <rect className="ca-line" x="231" y="233" width="67" height="6" rx="3" fill="#a1a4a1" />
          </g>
        </g>
      </g>

      {/* CARD 4: Main conversation bubble */}
      <g className="ca-appear ca-a4">
        <g className="ca-float ca-f4">
          <g className="ca-cardface">
            <rect x="405" y="174" width="201" height="94" rx="17" fill="#151718" />
            <path d="M433 255l-5 23 25-17" fill="#fcfaf4" stroke="#151718" strokeWidth="3" strokeLinejoin="round" />
            <rect x="400" y="169" width="201" height="94" rx="16" fill="#fcfaf4" stroke="#151718" strokeWidth="3" />
            <circle cx="422" cy="192" r="9" fill="#df4057" stroke="#151718" strokeWidth="2.5" />
            <rect x="438" y="187" width="70" height="7" rx="3.5" fill="#151718" />
            <g className="ca-badge-pop">
              <rect x="538" y="184" width="46" height="16" rx="8" fill="#7dd5ad" stroke="#151718" strokeWidth="2" />
              <path d="M555 192l4 4 8-8" stroke="#164d3a" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
            <rect className="ca-line" x="417" y="211" width="165" height="6" rx="3" fill="#707471" />
            <rect className="ca-line ca-line2" x="417" y="223" width="132" height="6" rx="3" fill="#a1a4a1" />
            <circle className="ca-typing" cx="422" cy="245" r="3.6" fill="#df4057" />
            <circle className="ca-typing ca-d2" cx="436" cy="245" r="3.6" fill="#df4057" />
            <circle className="ca-typing ca-d3" cx="450" cy="245" r="3.6" fill="#df4057" />
          </g>
        </g>
      </g>
    </svg>
  );
}

function IntelligenceArt() {
  const cols = 20;
  const rows = 8;
  const hot = new Set(["4-2", "5-2", "5-3", "6-3", "12-5", "13-5", "13-4", "14-5", "17-1", "9-6"]);
  return (
    <svg viewBox="0 0 400 220" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      {Array.from({ length: cols }).map((_, c) =>
        Array.from({ length: rows }).map((__, r) => {
          const key = `${c}-${r}`;
          const x = 28 + c * 18.5;
          const y = 36 + r * 21;
          return hot.has(key) ? (
            <rect key={key} x={x - 6} y={y - 6} width="12" height="12" rx="2" fill="#245CA7" stroke={INK} strokeWidth="2" />
          ) : (
            <circle key={key} cx={x} cy={y} r="2.4" fill={INK} fillOpacity="0.3" />
          );
        }),
      )}
      <rect x="92" y="62" width="50" height="40" rx="8" fill="none" stroke={INK} strokeWidth="2.5" />
      <rect x="240" y="104" width="64" height="40" rx="8" fill="none" stroke={INK} strokeWidth="2.5" />
      <g className="animate-scan motion-reduce:hidden">
        <rect x="0" y="18" width="12" height="184" rx="3" fill="#245CA7" stroke={INK} strokeWidth="2" />
      </g>
    </svg>
  );
}

function AutomationArt() {
  const stages = [36, 128, 220, 312];
  return (
    <svg viewBox="0 0 400 220" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      <path d="M60 110 H340" stroke={INK} strokeWidth="3" />
      <path d="M70 110 V58 H170 M262 110 V164 H330" stroke={INK} strokeWidth="2" strokeDasharray="5 5" fill="none" />
      {stages.map((x, i) => (
        <g key={x}>
          <rect x={x} y="86" width="62" height="48" rx="10" fill={i === 3 ? "#FFD454" : "#FFFFFF"} stroke={INK} strokeWidth="3" />
          <rect x={x + 12} y="102" width={i % 2 ? 24 : 36} height="5" rx="2.5" fill={INK} />
          <rect x={x + 12} y="113" width={i % 2 ? 32 : 20} height="5" rx="2.5" fill={INK} fillOpacity="0.35" />
        </g>
      ))}
      <circle cx="170" cy="58" r="7" fill="#D63D52" stroke={INK} strokeWidth="2.5" />
      <circle cx="330" cy="164" r="7" fill="#245CA7" stroke={INK} strokeWidth="2.5" />
      <rect x="56" y="102" width="16" height="16" rx="3" fill="#FFD454" stroke={INK} strokeWidth="2.5">
        <animate attributeName="x" values="40;330" dur="3.2s" repeatCount="indefinite" />
      </rect>
    </svg>
  );
}
