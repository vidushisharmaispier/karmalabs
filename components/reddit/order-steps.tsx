import {
  ArrowLeftRight,
  Bitcoin,
  CheckCheck,
  CreditCard,
  Landmark,
  Mail,
  Search,
  Send,
  ShieldCheck,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { CONTACT } from "@/lib/constants";
import { gmailComposeUrl } from "@/lib/email-links";

/* The 4 stops of "How to place an order", shared by the order line on
   /reddit and the order ticket in the "Book an order" popup. The copy follows
   the BHW thread. */

export const MONO = "font-[family-name:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace]";

export const TELEGRAM_URL = `https://t.me/${CONTACT.telegram}`;

export interface OrderStop {
  /** Station name on the line, e.g. "Visit & chat". */
  name: string;
  /** Stage label, e.g. "Contact". */
  stage: string;
  title: string;
  body: string;
  /** Short version for the ticket. */
  short: string;
  /** Line colour on dark backgrounds, and a deeper one for text on cream. */
  color: string;
  ink: string;
  chips: { icon: LucideIcon; label: string; href?: string }[];
}

export const PAY_METHODS: { icon: LucideIcon; label: string }[] = [
  { icon: CreditCard, label: "Card" },
  { icon: Bitcoin, label: "Crypto" },
  { icon: ArrowLeftRight, label: "Wise" },
  { icon: Wallet, label: "PayPal" },
  { icon: Landmark, label: "ACH" },
];

export function getOrderStops({
  commentPrice,
  postPrice,
  maxAge,
}: {
  commentPrice: number;
  postPrice: number;
  maxAge: number;
}): OrderStop[] {
  return [
    {
      name: "Visit & chat",
      stage: "Contact",
      title: "Talk to us on an official channel",
      body: `Tell us what you want, a Comment ($${commentPrice}) or a Post ($${postPrice}), plus your target subreddit or thread and your brand brief.`,
      short: "Send us your target subreddit and brand brief.",
      color: "var(--color-coral)",
      ink: "var(--color-red)",
      chips: [
        { icon: Send, label: `@${CONTACT.telegram}`, href: TELEGRAM_URL },
        { icon: Mail, label: "Email us", href: gmailComposeUrl(CONTACT.email, "Reddit order") },
      ],
    },
    {
      name: "We confirm",
      stage: "Review",
      title: "We check if it’s doable",
      body: `Before you spend a dollar, we check the subreddit’s rules and match an aged niche account (up to ${maxAge} years). You get a clear YES, or a better high-intent spot.`,
      short: "We check the rules and match an aged niche account.",
      color: "var(--color-yellow)",
      ink: "var(--color-yellow-deep)",
      chips: [
        { icon: Search, label: "Screened first" },
        { icon: ShieldCheck, label: "YES or a better spot" },
      ],
    },
    {
      name: "Pay via link",
      stage: "Payment",
      title: "Pay through your link",
      body: "Once it’s confirmed, we send a direct payment link. Pay your way. No monthly retainers, no hidden packages.",
      short: "We send a payment link. Card, crypto, Wise, PayPal or ACH.",
      color: "#8db8ff",
      ink: "var(--color-blue)",
      chips: PAY_METHODS,
    },
    {
      name: "Live link",
      stage: "Delivery",
      title: "Your mention goes live",
      body: "We write thread-native copy, post it from a dedicated aged account (1 account = 1 brand mention) and send you the live Reddit link.",
      short: "It goes live and you get the Reddit link.",
      color: "var(--color-mint)",
      ink: "#1f7a4a",
      chips: [
        { icon: CheckCheck, label: "Verified live URL" },
        { icon: ShieldCheck, label: "1 account = 1 mention" },
      ],
    },
  ];
}
