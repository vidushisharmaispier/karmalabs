import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "dark" | "ghost";
type Size = "sm" | "md" | "lg";

/* Bold buttons with a 2px ink outline and a small hard shadow that lifts
   on hover and presses flat on click. */
const base =
  "group/button relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-[12px] border-2 border-ink font-extrabold tracking-[-0.005em] transition-[translate,box-shadow,background-color] duration-150 hover:-translate-x-[2px] hover:-translate-y-[2px] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none disabled:pointer-events-none disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-red text-white shadow-[3px_3px_0_0_#111315] hover:shadow-[4px_4px_0_0_#111315]",
  secondary: "bg-cream text-ink shadow-[3px_3px_0_0_#111315] hover:bg-white hover:shadow-[4px_4px_0_0_#111315]",
  dark: "bg-ink text-white shadow-[3px_3px_0_0_#D63D52] hover:shadow-[4px_4px_0_0_#D63D52]",
  ghost: "",
};

const ghost =
  "group/button inline-flex items-center gap-1.5 font-extrabold text-ink underline decoration-2 underline-offset-[5px] hover:decoration-red";

const sizes: Record<Size, string> = {
  sm: "h-10 px-4 text-[0.875rem]",
  md: "h-11 px-5 text-[0.9375rem]",
  lg: "h-[52px] px-6 text-base",
};

export function buttonClasses({
  variant = "primary",
  size = "md",
  className,
}: { variant?: Variant; size?: Size; className?: string } = {}) {
  if (variant === "ghost") return cn(ghost, className);
  return cn(base, variants[variant], sizes[size], className);
}

function Arrow() {
  return (
    <ArrowRight
      className="size-4 transition-transform duration-200 group-hover/button:translate-x-0.5"
      strokeWidth={3}
      aria-hidden="true"
    />
  );
}

type ButtonLinkProps = {
  href: string;
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<ComponentProps<typeof Link>, "href" | "className" | "children">;

export function ButtonLink({ href, variant, size, arrow, className, children, ...rest }: ButtonLinkProps) {
  const isExternal = /^https?:\/\//i.test(href);
  const content = (
    <>
      {children}
      {arrow && <Arrow />}
    </>
  );
  if (isExternal) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClasses({ variant, size, className })}>
        {content}
      </a>
    );
  }
  return (
    <Link href={href} className={buttonClasses({ variant, size, className })} {...rest}>
      {content}
    </Link>
  );
}

type ButtonProps = {
  variant?: Variant;
  size?: Size;
} & ComponentProps<"button">;

export function Button({ variant, size, className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...rest} />;
}
