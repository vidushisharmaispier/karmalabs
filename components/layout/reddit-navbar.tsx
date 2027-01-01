"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ClipboardCheck, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { buttonClasses } from "@/components/ui/button";
import { redditNav, telegramNav } from "@/data/navigation";
import { cn } from "@/lib/utils";

/**
 * The menu while the site is Reddit-only (REDDIT_ONLY in data/navigation.ts):
 * the Reddit page, its sections and the account preview, Telegram services,
 * plus "Place an order" (the Telegram order form on the Telegram pages).
 */
export function RedditNavbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuId = useId();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Section links ("/reddit#pricing") are never shown as the current page.
  const isCurrent = (href: string) => !href.includes("#") && pathname === href;
  const linkBase =
    "inline-flex h-10 items-center rounded-[10px] border-2 px-3 text-[0.875rem] font-extrabold text-ink transition-colors";
  const onTelegram = pathname.startsWith("/telegram-services");
  const orderHref = onTelegram ? "/telegram-services#order" : "/reddit#how-to-order";
  const navItems = [...redditNav, ...telegramNav];

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b-2 border-ink bg-paper/95 backdrop-blur-sm transition-shadow duration-200",
          scrolled && !open && "shadow-[0_4px_0_0_#111315]",
        )}
      >
        <div className="mx-auto flex h-[76px] w-full max-w-[1200px] items-center gap-4 px-5 sm:px-8">
          <Link href="/reddit" aria-label="Karma Labs Reddit" className="shrink-0 rounded-md">
            <Logo />
          </Link>

          <nav aria-label="Main" className="hidden flex-1 justify-center lg:flex">
            <ul className="flex items-center gap-1">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isCurrent(item.href) ? "page" : undefined}
                    className={cn(
                      linkBase,
                      isCurrent(item.href) ? "border-ink bg-cream" : "border-transparent hover:border-ink hover:bg-cream",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <Link href={orderHref} className={cn(buttonClasses({ size: "sm" }), "ml-auto hidden h-11 px-4 sm:inline-flex lg:ml-0")}>
            <ClipboardCheck className="size-4" strokeWidth={2.5} aria-hidden="true" />
            Place an order
          </Link>

          <button
            type="button"
            className={cn(
              "ml-auto grid size-11 place-items-center rounded-[10px] border-2 border-ink text-ink shadow-nb-sm sm:ml-0 lg:hidden",
              open ? "bg-yellow" : "bg-cream",
            )}
            aria-expanded={open}
            aria-controls={`${menuId}-menu`}
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" strokeWidth={2.5} /> : <Menu className="size-5" strokeWidth={2.5} />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <m.div
            id={`${menuId}-menu`}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-0 top-[76px] z-40 border-b-2 border-ink bg-paper shadow-[0_6px_0_0_#111315] lg:hidden"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) setOpen(false);
            }}
          >
            <nav aria-label="Main" className="mx-auto flex max-w-[1200px] flex-col gap-1 px-5 py-4 sm:px-8">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isCurrent(item.href) ? "page" : undefined}
                  className={cn(
                    "rounded-[10px] border-2 px-4 py-3 text-base font-extrabold text-ink",
                    isCurrent(item.href) ? "border-ink bg-cream" : "border-transparent hover:border-ink hover:bg-cream",
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <Link href={orderHref} className={cn(buttonClasses({ size: "lg" }), "mt-2 w-full sm:hidden")}>
                <ClipboardCheck className="size-4" strokeWidth={2.5} aria-hidden="true" />
                Place an order
              </Link>
            </nav>
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}
