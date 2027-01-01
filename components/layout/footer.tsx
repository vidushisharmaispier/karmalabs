import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { Container } from "@/components/ui/container";
import { footerNav, REDDIT_ONLY, redditNav, telegramNav } from "@/data/navigation";
import { CONTACT, SITE } from "@/lib/constants";
import { gmailComposeUrl } from "@/lib/email-links";

function Column({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div>
      <h2 className="text-eyebrow font-sans text-yellow">{title}</h2>
      <ul className="mt-5 space-y-3">
        {links.map((l) => (
          <li key={l.label}>
            <Link
              href={l.href}
              className="text-sm font-semibold text-white/85 underline-offset-4 transition-colors hover:text-white hover:underline hover:decoration-yellow hover:decoration-2"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative border-t-2 border-ink bg-ink text-white">
      <Container className="overflow-hidden py-16 md:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link href={REDDIT_ONLY ? "/reddit" : "/"} aria-label="Karma Labs home" className="inline-block rounded-md">
              <Logo inverted />
            </Link>
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-white/80">
              {REDDIT_ONLY
                ? "Reddit posts and comments from aged accounts with niche-specific history. One account, one brand mention."
                : "Community marketing, intelligence and Telegram automation for businesses that grow where their customers talk."}
            </p>
            {(CONTACT.email || CONTACT.telegram) && (
              <div className="mt-6 space-y-1.5 text-sm font-semibold">
                {CONTACT.email && (
                  <a href={gmailComposeUrl(CONTACT.email)} target="_blank" rel="noopener noreferrer" className="block text-white hover:text-yellow">
                    {CONTACT.email}
                  </a>
                )}
                {CONTACT.telegram && (
                  <a
                    href={`https://t.me/${CONTACT.telegram}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block text-white hover:text-yellow"
                  >
                    @{CONTACT.telegram} on Telegram
                  </a>
                )}
              </div>
            )}
          </div>
          {REDDIT_ONLY ? (
            <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-8">
              <Column title="Reddit" links={redditNav} />
              <Column title="Telegram" links={telegramNav} />
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-8">
              <Column title="Solutions" links={footerNav.solutions} />
              <Column title="Products" links={footerNav.products} />
              <Column title="Company" links={footerNav.company} />
            </div>
          )}
        </div>

        <p
          aria-hidden="true"
          className="mt-20 select-none whitespace-nowrap font-display text-[clamp(2.6rem,0.4rem+10.8vw,10.25rem)] leading-[0.82] tracking-[-0.045em] text-white/[0.07]"
        >
          KARMA LABS
        </p>

        <div className="mt-12 flex flex-col gap-4 border-t-2 border-white/15 pt-8 text-sm text-white/75 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {year} {SITE.name}. All rights reserved.
          </p>
          <div className="flex gap-6 font-semibold">
            <Link href="/terms" className="transition-colors hover:text-yellow">
              Terms &amp; Conditions
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-yellow">
              Privacy Policy
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
