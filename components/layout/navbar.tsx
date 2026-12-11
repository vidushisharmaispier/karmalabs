"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, m } from "framer-motion";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { mainNav } from "@/data/navigation";
import { categories, categoryTheme, getServiceTheme } from "@/data/categories";
import { getService } from "@/data/services";
import { products } from "@/data/products";
import { cn } from "@/lib/utils";

type MenuId = "solutions" | "products";

/* Solutions menu: one column per category, linking to real pages only. */
const solutionsMenu = categories.map((c) => {
  const slugs = Array.from(new Set(c.items.map((i) => i.slug)));
  const entries =
    c.id === "intelligence"
      ? [
          { label: "Reddit Intelligence", slug: "reddit-intelligence" },
          { label: "Telegram Channel Intelligence", slug: "tg-ads-extension" },
        ]
      : slugs.map((slug) => ({ label: getService(slug)?.name ?? slug, slug }));
  return { ...c, entries };
});

function isActive(pathname: string, href: string) {
  const path = href.split("#")[0];
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(path + "/");
}

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef<number | undefined>(undefined);
  const hoverOpenedAt = useRef(0);
  const menuId = useId();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close everything on navigation.
  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [pathname]);

  // Lock page scroll behind the mobile menu.
  useEffect(() => {
    document.documentElement.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const openOnHover = useCallback((id: MenuId) => {
    window.clearTimeout(closeTimer.current);
    setOpenMenu((current) => {
      if (current !== id) hoverOpenedAt.current = Date.now();
      return id;
    });
  }, []);

  const scheduleClose = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpenMenu(null), 140);
  }, []);

  const toggleOnClick = (id: MenuId) => {
    // A click (or tap) that lands right after hover opened the menu keeps it open.
    if (Date.now() - hoverOpenedAt.current < 400) {
      setOpenMenu(id);
      return;
    }
    setOpenMenu((current) => (current === id ? null : id));
  };

  const linkBase =
    "inline-flex h-10 items-center gap-1 rounded-[10px] border-2 px-3 text-[0.875rem] font-extrabold text-ink transition-colors";

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b-2 border-ink bg-paper/95 backdrop-blur-sm transition-shadow duration-200",
          scrolled && !mobileOpen && "shadow-[0_4px_0_0_#111315]",
        )}
      >
        <div className="mx-auto flex h-[76px] w-full max-w-[1200px] items-center gap-6 px-5 sm:px-8">
          <Link href="/" aria-label="Karma Labs home" className="shrink-0 rounded-md">
            <Logo />
          </Link>

          {/* Desktop navigation */}
          <nav aria-label="Main" className="relative hidden flex-1 justify-center xl:flex" onMouseLeave={scheduleClose}>
            <ul className="flex items-center gap-1">
              {mainNav.map((item) => {
                const active = isActive(pathname, item.href) && !item.href.includes("#");
                if (item.menu) {
                  const open = openMenu === item.menu;
                  return (
                    <li key={item.label} onMouseEnter={() => openOnHover(item.menu)}>
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={`${menuId}-${item.menu}`}
                        onClick={() => toggleOnClick(item.menu)}
                        className={cn(
                          linkBase,
                          open
                            ? "border-ink bg-yellow"
                            : active
                              ? "border-ink bg-paper"
                              : "border-transparent hover:border-ink hover:bg-paper",
                        )}
                      >
                        {item.label}
                        <ChevronDown
                          className={cn("size-4 transition-transform duration-200", open && "rotate-180")}
                          strokeWidth={2.5}
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                }
                return (
                  <li key={item.label} onMouseEnter={() => setOpenMenu(null)}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        linkBase,
                        active ? "border-ink bg-paper" : "border-transparent hover:border-ink hover:bg-paper",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <AnimatePresence>
              {openMenu && (
                <m.div
                  key={openMenu}
                  id={`${menuId}-${openMenu}`}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4, transition: { duration: 0.1 } }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  onMouseEnter={() => window.clearTimeout(closeTimer.current)}
                  onClick={(e) => {
                    if ((e.target as HTMLElement).closest("a")) setOpenMenu(null);
                  }}
                  className="absolute left-1/2 top-full -translate-x-1/2 pt-3"
                >
                  {openMenu === "solutions" ? <SolutionsPanel /> : <ProductsPanel />}
                </m.div>
              )}
            </AnimatePresence>
          </nav>

          {/* Desktop actions */}
          <div className="ml-auto hidden items-center gap-2 xl:flex">
            <Link
              href="/contact"
              className={cn(
                linkBase,
                pathname === "/contact" ? "border-ink bg-paper" : "border-transparent hover:border-ink hover:bg-paper",
              )}
            >
              Contact Us
            </Link>
            <ButtonLink href="/solutions" size="sm" variant="dark" arrow className="h-11 px-4">
              Explore solutions
            </ButtonLink>
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            className={cn(
              "ml-auto grid size-11 place-items-center rounded-[10px] border-2 border-ink text-ink shadow-nb-sm xl:hidden",
              mobileOpen ? "bg-yellow" : "bg-cream",
            )}
            aria-expanded={mobileOpen}
            aria-controls={`${menuId}-mobile`}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="size-5" strokeWidth={2.5} /> : <Menu className="size-5" strokeWidth={2.5} />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <m.div
            id={`${menuId}-mobile`}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-0 bottom-0 top-[76px] z-40 overflow-y-auto bg-paper xl:hidden"
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) {
                document.documentElement.style.overflow = "";
                setMobileOpen(false);
              }
            }}
          >
            <MobileMenu pathname={pathname} />
          </m.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ------------------------------------------------------------------ */

function PanelShell({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("overflow-hidden rounded-[14px] border-2 border-ink bg-cream shadow-nb-lg", className)}>
      {children}
    </div>
  );
}

function SolutionsPanel() {
  return (
    <PanelShell className="w-[780px]">
      <div className="grid grid-cols-3 divide-x-2 divide-ink">
        {solutionsMenu.map((c) => {
          const theme = categoryTheme[c.id];
          return (
            <div key={c.id} className="flex flex-col">
              <Link
                href={`/solutions#${c.anchor}`}
                className={cn("block border-b-2 border-ink p-4 transition-[filter] hover:brightness-95", theme.soft)}
              >
                <span className="text-eyebrow block text-ink/70">{c.number}</span>
                <span className="mt-1 block font-display text-[1.05rem] tracking-[-0.02em] text-ink">{c.name}</span>
                <span className="mt-1.5 block text-[13px] leading-snug text-ink/80">{c.tagline}</span>
              </Link>
              <ul className="space-y-0.5 p-2.5">
                {c.entries.map((entry) => {
                  const s = getService(entry.slug);
                  if (!s) return null;
                  const sTheme = getServiceTheme(s.slug);
                  return (
                    <li key={entry.label}>
                      <Link
                        href={`/services/${entry.slug}`}
                        className="group/item flex items-center gap-2.5 rounded-[8px] border-2 border-transparent px-2 py-2 text-sm font-bold text-ink transition-colors hover:border-ink hover:bg-paper"
                      >
                        <span className={cn("grid size-7 shrink-0 place-items-center rounded-[7px] border-[1.5px] border-ink", sTheme.fill)}>
                          <Icon name={s.icon} className="size-3.5" strokeWidth={2.25} />
                        </span>
                        <span className="flex-1">{entry.label}</span>
                        <ArrowRight
                          className="size-4 -translate-x-1 opacity-0 transition-[opacity,translate] group-hover/item:translate-x-0 group-hover/item:opacity-100"
                          strokeWidth={2.5}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between border-t-2 border-ink bg-paper px-5 py-3 text-sm">
        <span className="font-medium text-muted">Not sure which fits? We&rsquo;ll help you choose.</span>
        <div className="flex items-center gap-4">
          <Link href="/contact" className="font-semibold text-ink underline decoration-2 underline-offset-4 hover:decoration-red">
            Talk to us
          </Link>
          <Link href="/solutions" className="inline-flex items-center gap-1 font-bold text-ink">
            All solutions <ArrowRight className="size-4" strokeWidth={2.5} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </PanelShell>
  );
}

function ProductsPanel() {
  return (
    <PanelShell className="w-[560px]">
      <ul className="space-y-1 p-2.5">
        {products.map((p) => {
          const pTheme = getServiceTheme(p.slug);
          return (
          <li key={p.slug}>
            <Link
              href={`/services/${p.slug}`}
              className="flex items-start gap-3.5 rounded-[10px] border-2 border-transparent p-3 transition-colors hover:border-ink hover:bg-blue-soft"
            >
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-[9px] border-2 border-ink shadow-nb-sm", pTheme.fill)}>
                <Icon name={p.icon} className="size-[18px]" strokeWidth={2.25} />
              </span>
              <span className="min-w-0">
                <span className="flex items-baseline gap-2">
                  <span className="font-display tracking-[-0.02em] text-ink">{p.name}</span>
                  <span className="text-xs font-medium text-muted">{p.productType}</span>
                </span>
                <span className="mt-0.5 block text-[13px] leading-snug text-muted">{p.summary}</span>
              </span>
            </Link>
          </li>
          );
        })}
      </ul>
      <div className="flex items-center justify-between border-t-2 border-ink bg-paper px-5 py-3 text-sm">
        <span className="font-medium text-muted">Built for Telegram advertising teams.</span>
        <Link href="/products" className="inline-flex items-center gap-1 font-bold text-ink">
          All products <ArrowRight className="size-4" strokeWidth={2.5} aria-hidden="true" />
        </Link>
      </div>
    </PanelShell>
  );
}

/* ------------------------------------------------------------------ */

function MobileSection({ label, children }: { label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="border-b-2 border-ink">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between py-4 font-display text-xl tracking-[-0.03em] text-ink"
      >
        {label}
        <span className={cn("grid size-8 place-items-center rounded-[8px] border-2 border-ink", open ? "bg-yellow" : "bg-cream")}>
          <ChevronDown
            className={cn("size-4 transition-transform duration-200", open && "rotate-180")}
            strokeWidth={2.5}
            aria-hidden="true"
          />
        </span>
      </button>
      <div id={id} hidden={!open} className="pb-5">
        {children}
      </div>
    </div>
  );
}

function MobileMenu({ pathname }: { pathname: string }) {
  const linkClass = (href: string) =>
    cn(
      "flex items-center justify-between border-b-2 border-ink py-4 font-display text-xl tracking-[-0.03em] text-ink",
      isActive(pathname, href) && !href.includes("#") && "text-red",
    );

  return (
    <nav aria-label="Mobile" className="flex min-h-full flex-col px-5 pb-8 pt-2 sm:px-8">
      <Link href="/" className={linkClass("/")}>
        Home
      </Link>
      <MobileSection label="Solutions">
        <div className="space-y-4">
          {solutionsMenu.map((c) => (
            <div key={c.id} className="rounded-[12px] border-2 border-ink bg-cream">
              <Link
                href={`/solutions#${c.anchor}`}
                className={cn("flex items-center gap-2 rounded-t-[10px] border-b-2 border-ink px-3.5 py-2.5 text-sm font-bold text-ink", categoryTheme[c.id].soft)}
              >
                <span className="font-mono text-xs">{c.number}</span>
                {c.name}
              </Link>
              <ul className="p-1.5">
                {c.entries.map((e) => (
                  <li key={e.label}>
                    <Link href={`/services/${e.slug}`} className="flex items-center gap-2.5 rounded-[8px] px-2.5 py-2 text-[0.9375rem] font-semibold text-ink">
                      <span className={cn("size-2 shrink-0 rounded-full border border-ink", getServiceTheme(e.slug).dot)} aria-hidden="true" />
                      {e.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <Link href="/solutions" className="inline-flex items-center gap-1 text-sm font-bold text-ink">
            All solutions <ArrowRight className="size-4" strokeWidth={2.5} aria-hidden="true" />
          </Link>
        </div>
      </MobileSection>
      <MobileSection label="Products">
        <ul className="space-y-2">
          {products.map((p) => (
            <li key={p.slug}>
              <Link
                href={`/services/${p.slug}`}
                className="flex items-center gap-3 rounded-[10px] border-2 border-ink bg-cream px-3 py-2.5"
              >
                <span className={cn("grid size-8 place-items-center rounded-[7px] border-[1.5px] border-ink", getServiceTheme(p.slug).fill)}>
                  <Icon name={p.icon} className="size-4" strokeWidth={2.25} />
                </span>
                <span className="font-display tracking-[-0.02em] text-ink">{p.name}</span>
                <span className="text-xs font-medium text-muted">{p.productType}</span>
              </Link>
            </li>
          ))}
          <li className="pt-2">
            <Link href="/products" className="inline-flex items-center gap-1 text-sm font-bold text-ink">
              All products <ArrowRight className="size-4" strokeWidth={2.5} aria-hidden="true" />
            </Link>
          </li>
        </ul>
      </MobileSection>
      <Link href="/solutions#intelligence" className={linkClass("/solutions#intelligence")}>
        Intelligence
      </Link>
      <Link href="/about" className={linkClass("/about")}>
        About
      </Link>
      <Link href="/contact" className={linkClass("/contact")}>
        Contact Us
      </Link>

      <div className="mt-auto grid gap-3 pt-10">
        <ButtonLink href="/solutions" size="lg" arrow>
          Explore solutions
        </ButtonLink>
        <ButtonLink href="/contact" variant="secondary" size="lg" className="bg-cream">
          Contact us
        </ButtonLink>
      </div>
    </nav>
  );
}
