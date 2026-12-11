import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { services } from "@/data/services";

export default function NotFound() {
  return (
    <section className="relative isolate pb-24 pt-36 lg:pt-44">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[560px] bg-grid-ink" />
      <Container className="max-w-2xl text-center">
        <p className="inline-block -rotate-3 rounded-[12px] border-2 border-ink bg-yellow px-5 py-2 font-mono text-4xl font-bold text-ink shadow-nb">
          404
        </p>
        <h1 className="mt-8 text-h2 text-ink">This page doesn&rsquo;t exist.</h1>
        <p className="mx-auto mt-4 max-w-md text-lead text-muted">
          The link may be old or mistyped. Start from the homepage or jump straight to a service.
        </p>
        <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
          <ButtonLink href="/" size="lg">
            Go to homepage
          </ButtonLink>
          <ButtonLink href="/solutions" variant="secondary" size="lg">
            Explore Solutions
          </ButtonLink>
        </div>
        <ul className="mt-14 flex flex-wrap justify-center gap-2">
          {services.map((s) => (
            <li key={s.slug}>
              <Link
                href={`/services/${s.slug}`}
                className="inline-flex h-9 items-center rounded-full border-2 border-ink bg-cream px-3.5 text-sm font-bold text-ink transition-[translate,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-nb-sm"
              >
                {s.name}
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
