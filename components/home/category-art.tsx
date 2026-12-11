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
  const cx = 200;
  const cy = 110;
  const nodes = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2 + 0.2;
    const r = i % 2 === 0 ? 150 : 112;
    return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r * 0.55, i };
  });
  const linked = new Set([0, 3, 5, 8, 10]);
  return (
    <svg viewBox="0 0 400 220" className="h-full w-full" preserveAspectRatio="xMidYMid slice">
      {nodes.map((n) => (
        <line
          key={`l${n.i}`}
          x1={cx}
          y1={cy}
          x2={n.x}
          y2={n.y}
          stroke={INK}
          strokeWidth={linked.has(n.i) ? 2.5 : 1.5}
          strokeDasharray={linked.has(n.i) ? undefined : "4 5"}
          strokeOpacity={linked.has(n.i) ? 1 : 0.35}
        />
      ))}
      {nodes.map((n) => (
        <circle
          key={n.i}
          cx={n.x}
          cy={n.y}
          r={linked.has(n.i) ? 11 : 7}
          fill={linked.has(n.i) ? "#D63D52" : "#FFFFFF"}
          stroke={INK}
          strokeWidth="2.5"
        />
      ))}
      <rect x={cx - 26} y={cy - 26} width="52" height="52" rx="12" fill="#D63D52" stroke={INK} strokeWidth="3" />
      <rect x={cx - 13} y={cy - 14} width="5" height="28" rx="1.5" fill={INK} />
      <path d={`M${cx + 12} ${cy - 13} ${cx} ${cy}l12 13`} stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx={cx} cy={cy} r="5" fill="#FFD454" stroke={INK} strokeWidth="2.5" />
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
