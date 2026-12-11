import { Info } from "lucide-react";
import { Container } from "./container";

/** Placeholder layout for legal pages until the final text is ready. */
export function LegalPage({
  title,
  updated,
  sections,
}: {
  title: string;
  updated: string;
  sections: { heading: string; body: string }[];
}) {
  return (
    <section className="relative isolate pb-24 pt-32 sm:pt-36 lg:pt-40">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-grid-ink" />
      <Container className="max-w-[760px]">
        <h1 className="text-h2 text-ink">{title}</h1>
        <p className="mt-3 font-mono text-sm text-muted">{updated}</p>
        <div className="mt-8 flex gap-3 rounded-[12px] border-2 border-ink bg-yellow-soft p-4 text-sm font-medium leading-relaxed text-ink shadow-nb">
          <Info className="mt-0.5 size-4 shrink-0" strokeWidth={2.5} aria-hidden="true" />
          <p>This page is a placeholder. The full {title.toLowerCase()} will be published here before launch.</p>
        </div>
        <div className="mt-12 space-y-10">
          {sections.map((s) => (
            <div key={s.heading}>
              <h2 className="text-lg font-bold tracking-[-0.02em] text-ink">{s.heading}</h2>
              <p className="mt-3 leading-relaxed text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
