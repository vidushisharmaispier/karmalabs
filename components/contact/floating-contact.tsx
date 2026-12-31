"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, m } from "framer-motion";
import { Check, ChevronLeft, CircleAlert, LoaderCircle, Mail, Menu, MessageCircle, PencilLine, RotateCw, Send, SendHorizontal, X } from "lucide-react";
import logo from "@/components/brand/karma-labs-logo.png";
import { CONTACT } from "@/lib/constants";
import { gmailComposeUrl } from "@/lib/email-links";
import { normalizeTelegram, validateTelegram } from "@/lib/contact";
import {
  fetchMessages,
  getSessionId,
  loadContact,
  loadFirstDetails,
  POLL_MS,
  saveContact,
  saveFirstDetails,
  sendQuickChat,
  toMillis,
  type ChatContact,
  type ChatMessage,
} from "@/lib/live-chat";
import { cn } from "@/lib/utils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TELEGRAM_URL = `https://t.me/${CONTACT.telegram}`;

const inputClass =
  "w-full rounded-[12px] bg-[#F1F1F1] px-4 text-[15px] text-[#111315] placeholder:text-[#8A8A8A] transition-[background-color,box-shadow] duration-150 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#111315]";

/** A message the visitor sent that hasn't come back from the bot yet. */
interface Pending {
  key: string;
  text: string;
  failed: boolean;
}

/** Adds new messages, drops duplicates and keeps them in time order. */
function merge(current: ChatMessage[], incoming: ChatMessage[]): ChatMessage[] {
  const byId = new Map(current.map((msg) => [msg.id, msg]));
  incoming.forEach((msg) => byId.set(msg.id, msg));
  return [...byId.values()].sort((a, b) => a.timestamp - b.timestamp);
}

/** Checks the "Email or Telegram" field. Returns the contact, or the error to show. */
function toContact(name: string, handle: string): ChatContact | string {
  const value = handle.trim();
  if (!value) return "Enter your email or Telegram username, so we can reply.";
  const isEmail = EMAIL_PATTERN.test(value);
  if (!isEmail && validateTelegram(value)) return "Enter a valid email, or a Telegram username like @yourname.";
  return {
    ...(name.trim() ? { name: name.trim() } : {}),
    ...(isEmail ? { email: value } : { tg_id: normalizeTelegram(value) }),
  };
}

function timeLabel(ts: number): string {
  return new Date(toMillis(ts)).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/** The Karma Labs logo, for the header and beside replies. */
function Avatar({ className }: { className?: string }) {
  return (
    <span className={cn("relative block shrink-0 overflow-hidden bg-white", className)}>
      <Image src={logo} alt="" fill unoptimized sizes="44px" className="object-cover" />
    </span>
  );
}

/** One item in the conversation, in order. */
type Item =
  | { kind: "user"; key: string; text: string; time?: number; first: boolean; pending?: Pending }
  | { kind: "agent"; key: string; text: string; time: number; name: string };

const isReply = (item?: Item) => !!item && item.kind !== "user";
const replyName = (item: Item) => (item.kind === "agent" ? item.name : "");

/** The visitor's first message, shown with the details they gave. */
function DetailsCard({ contact, text }: { contact: ChatContact | null; text: string }) {
  const row = (label: string, value: ReactNode) => (
    <p>
      <span className="text-[#555]">{label} :</span> {value}
    </p>
  );
  return (
    <div className="space-y-1.5">
      {contact?.name && row("Name", contact.name)}
      {contact?.email && row("Email", <span className="underline underline-offset-2">{contact.email}</span>)}
      {contact?.tg_id && row("Telegram", <span className="underline underline-offset-2">{contact.tg_id}</span>)}
      {row("Message", <span className="whitespace-pre-wrap break-words">{text}</span>)}
    </div>
  );
}

/**
 * Live chat with Karma Labs. The first message asks for an email or
 * Telegram username; after that the visitor just chats. Replies sent from
 * Telegram show up here while the chat is open.
 */
export function FloatingContact() {
  const pathname = usePathname();
  const id = useId();
  const [open, setOpen] = useState(false);

  const [contact, setContact] = useState<ChatContact | null>(null);
  const [firstDetails, setFirstDetails] = useState<ChatContact | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pending, setPending] = useState<Pending[]>([]);
  const [hasMoreOlder, setHasMoreOlder] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [offline, setOffline] = useState(false);

  // Intro form
  const [name, setName] = useState("");
  const [reply, setReply] = useState("");
  const [introError, setIntroError] = useState("");
  const [sendingIntro, setSendingIntro] = useState(false);

  const [draft, setDraft] = useState("");
  const [sendError, setSendError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  // "Change my details": edit name and email/Telegram without leaving the chat.
  const [editing, setEditing] = useState(false);
  const [savedNote, setSavedNote] = useState(false);

  const sessionRef = useRef<string>("");
  const oldestTs = useRef(0);
  const latestTs = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuOpenRef = useRef(false);
  menuOpenRef.current = menuOpen;
  const editingRef = useRef(false);
  editingRef.current = editing;
  const savedTimer = useRef<number | undefined>(undefined);

  // Session and saved contact come from the visitor's browser.
  useEffect(() => {
    sessionRef.current = getSessionId();
    setContact(loadContact());
    setFirstDetails(loadFirstDetails());
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  // The options menu closes when the chat closes or on a click elsewhere.
  useEffect(() => {
    if (!open) {
      setMenuOpen(false);
      setEditing(false);
    }
  }, [open]);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [menuOpen]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menuOpenRef.current) setMenuOpen(false);
      else if (editingRef.current) setEditing(false);
      else setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const receive = useCallback((incoming: ChatMessage[]) => {
    if (!incoming.length) return;
    setMessages((cur) => merge(cur, incoming));
    latestTs.current = Math.max(
      latestTs.current,
      ...incoming.map((msg) => msg.timestamp),
    );
    if (!oldestTs.current)
      oldestTs.current = Math.min(...incoming.map((msg) => msg.timestamp));
    // A visitor message that came back from the bot replaces its "sending" copy.
    setPending((cur) => {
      const next = [...cur];
      incoming
        .filter((msg) => msg.sender === "user")
        .forEach((msg) => {
          const i = next.findIndex(
            (p) => !p.failed && p.text.trim() === msg.text.trim(),
          );
          if (i >= 0) next.splice(i, 1);
        });
      return next;
    });
  }, []);

  // 2. Latest 30 messages when the chat opens.
  const loadInitial = useCallback(async () => {
    try {
      const { messages: latest, hasMore } = await fetchMessages(
        sessionRef.current,
        { limit: 30 },
      );
      if (latest.length) {
        oldestTs.current = latest[0].timestamp;
        receive(latest);
      }
      setHasMoreOlder(hasMore);
      setOffline(false);
    } catch {
      setOffline(true);
    } finally {
      setLoaded(true);
    }
  }, [receive]);

  // 4. New replies, every few seconds while the chat is open.
  const poll = useCallback(async () => {
    try {
      const { messages: fresh } = latestTs.current
        ? await fetchMessages(sessionRef.current, { after: latestTs.current })
        : await fetchMessages(sessionRef.current, { limit: 30 });
      receive(fresh);
      setOffline(false);
    } catch {
      setOffline(true);
    }
  }, [receive]);

  useEffect(() => {
    if (!open || !contact) return;
    if (!loaded) void loadInitial();
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") void poll();
    }, POLL_MS);
    return () => window.clearInterval(timer);
  }, [open, contact, loaded, loadInitial, poll]);

  // 3. Older messages when the visitor scrolls to the top.
  const loadOlder = useCallback(async () => {
    if (!hasMoreOlder || !oldestTs.current || loadingOlder) return;
    const list = listRef.current;
    const before = list ? list.scrollHeight : 0;
    setLoadingOlder(true);
    try {
      const { messages: older, hasMore } = await fetchMessages(
        sessionRef.current,
        { before: oldestTs.current, limit: 30 },
      );
      if (older.length) {
        oldestTs.current = older[0].timestamp;
        stickToBottom.current = false;
        setMessages((cur) => merge(cur, older));
        // Keep the visitor's place instead of jumping.
        requestAnimationFrame(() => {
          if (list) list.scrollTop = list.scrollHeight - before;
        });
      }
      setHasMoreOlder(hasMore);
    } catch {
      setOffline(true);
    } finally {
      setLoadingOlder(false);
    }
  }, [hasMoreOlder, loadingOlder]);

  // Follow new messages when the visitor is at the bottom.
  useEffect(() => {
    const list = listRef.current;
    if (list && stickToBottom.current) list.scrollTop = list.scrollHeight;
  }, [messages, pending, open, editing]);

  const onScroll = () => {
    const list = listRef.current;
    if (!list) return;
    stickToBottom.current =
      list.scrollHeight - list.scrollTop - list.clientHeight < 60;
    if (list.scrollTop < 40) void loadOlder();
  };

  // 1. Send a message.
  const send = useCallback(
    async (text: string, as: ChatContact, retryKey?: string) => {
      const key =
        retryKey ?? `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setPending((cur) =>
        retryKey
          ? cur.map((p) => (p.key === key ? { ...p, failed: false } : p))
          : [...cur, { key, text, failed: false }],
      );
      stickToBottom.current = true;
      try {
        await sendQuickChat(sessionRef.current, as, text);
        setSendError("");
        await poll();
        return true;
      } catch (err) {
        setPending((cur) =>
          cur.map((p) => (p.key === key ? { ...p, failed: true } : p)),
        );
        setSendError(
          err instanceof Error ? err.message : "Message wasn't delivered.",
        );
        return false;
      }
    },
    [poll],
  );

  const submitIntro = async (e: FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    const next = toContact(name, reply);
    if (typeof next === "string") return setIntroError(next);
    if (text.length < 2) return setIntroError("Write your message.");
    setIntroError("");

    setSendingIntro(true);
    setContact(next);
    saveContact(next);
    if (!firstDetails) {
      setFirstDetails(next);
      saveFirstDetails(next);
    }
    setDraft("");
    setLoaded(true);
    const ok = await send(text, next);
    setSendingIntro(false);
    if (!ok) setOffline(true);
  };

  const submitDraft = () => {
    const text = draft.trim();
    if (!text || !contact) return;
    setDraft("");
    void send(text, contact);
  };

  const onComposerKey = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submitDraft();
    }
  };

  const startEditing = () => {
    setMenuOpen(false);
    setName(contact?.name ?? "");
    setReply(contact?.email ?? contact?.tg_id ?? "");
    setIntroError("");
    setEditing(true);
  };

  const cancelEditing = () => {
    stickToBottom.current = true;
    setEditing(false);
    setIntroError("");
  };

  const saveDetails = (e: FormEvent) => {
    e.preventDefault();
    const next = toContact(name, reply);
    if (typeof next === "string") return setIntroError(next);
    setIntroError("");
    setContact(next);
    saveContact(next);
    stickToBottom.current = true;
    setEditing(false);
    setSavedNote(true);
    window.clearTimeout(savedTimer.current);
    savedTimer.current = window.setTimeout(() => setSavedNote(false), 3500);
  };

  useEffect(() => () => window.clearTimeout(savedTimer.current), []);

  if (pathname === "/contact") return null;

  const contactLabel = contact?.email ?? contact?.tg_id ?? "";

  // The conversation in order. The visitor's first message (once the start
  // of the conversation is loaded) shows the details they gave.
  const items: Item[] = [];
  const firstUser = hasMoreOlder ? -2 : messages.findIndex((msg) => msg.sender === "user");
  messages.forEach((msg, i) => {
    if (msg.sender === "user") {
      items.push({ kind: "user", key: msg.id, text: msg.text, time: msg.timestamp, first: i === firstUser });
    } else {
      items.push({ kind: "agent", key: msg.id, text: msg.text, time: msg.timestamp, name: msg.agentName || "Karma Labs" });
    }
  });
  pending.forEach((p, i) => {
    items.push({ kind: "user", key: p.key, text: p.text, first: firstUser === -1 && i === 0, pending: p });
  });

  // Messages from the same side (and the same person) form a run.
  const sameRun = (a?: Item, b?: Item) =>
    !!a && !!b && (a.kind === "user" ? b.kind === "user" : isReply(b) && replyName(a) === replyName(b));

  const renderItem = (item: Item, i: number) => {
    const prev = items[i - 1];
    const next = items[i + 1];
    const gap = i === 0 ? "" : sameRun(prev, item) ? "mt-1.5" : "mt-5";
    const lastInRun = !sameRun(item, next);

    if (item.kind === "user") {
      const p = item.pending;
      return (
        <div key={item.key} className={cn("flex flex-col items-end", gap)}>
          <div
            className={cn(
              "max-w-[84%] rounded-[16px] bg-[#E8E8E8] px-4 py-3 text-[15.5px] leading-[1.55] text-[#2B2B2B]",
              p && !p.failed && "opacity-70",
              p?.failed && "bg-[#FDECEE] ring-1 ring-[#E0A3AC]",
            )}
          >
            {item.first ? <DetailsCard contact={firstDetails ?? contact} text={item.text} /> : <p className="whitespace-pre-wrap break-words">{item.text}</p>}
          </div>
          {p?.failed ? (
            <button
              type="button"
              onClick={() => contact && void send(p.text, contact, p.key)}
              className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-semibold text-[#C2262E] hover:underline"
            >
              <RotateCw className="size-3" strokeWidth={2.5} aria-hidden="true" />
              Not sent. Try again
            </button>
          ) : (
            (p || lastInRun) && (
              <p className="mt-1 text-[11px] text-[#9A9A9A]">{p ? "Sending…" : item.time ? timeLabel(item.time) : ""}</p>
            )
          )}
        </div>
      );
    }

    // Replies from Karma Labs: name on the first of a run, logo and time on the last.
    const showName = !sameRun(prev, item);
    const time = lastInRun ? item.time : undefined;

    return (
      <div key={item.key} className={cn("flex items-end gap-2.5", gap)}>
        <div className={cn("w-10 shrink-0", time && "mb-[19px]")}>
          {lastInRun && <Avatar className="size-10 rounded-[12px] ring-1 ring-black/10" />}
        </div>
        <div className="flex min-w-0 max-w-[82%] flex-col items-start">
          {showName && <p className="mb-1.5 text-[13.5px] text-[#3A3A3A]">{replyName(item)}</p>}
          <div className="rounded-[16px] bg-[#111315] px-4 py-3 text-[15.5px] leading-[1.55] text-white">
            <p className="whitespace-pre-wrap break-words">{item.text}</p>
          </div>
          {time ? <p className="mt-1 text-[11px] text-[#9A9A9A]">{timeLabel(time)}</p> : null}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <m.div
            id={`${id}-panel`}
            role="dialog"
            aria-label="Live chat with Karma Labs"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="flex h-[min(78dvh,640px)] w-[min(92vw,390px)] origin-bottom-right flex-col overflow-hidden rounded-[22px] bg-white shadow-[0_24px_60px_-12px_rgba(0,0,0,0.5)] ring-1 ring-black/10 max-sm:fixed max-sm:inset-0 max-sm:h-dvh max-sm:w-full max-sm:rounded-none max-sm:ring-0"
          >
            {/* Header */}
            <div className="relative flex shrink-0 items-center gap-3 bg-[#0B0B0C] px-4 py-3.5 text-white">
              {editing && (
                <button
                  type="button"
                  onClick={cancelEditing}
                  aria-label="Back to chat"
                  className="-ml-2 -mr-1 grid size-9 shrink-0 place-items-center rounded-full transition-colors hover:bg-white/10"
                >
                  <ChevronLeft className="size-6" strokeWidth={2.25} />
                </button>
              )}
              <Avatar className="size-11 rounded-full ring-2 ring-white" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[19px] font-semibold leading-tight">Karma Labs</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[13px] text-white/75">
                  <span className={cn("size-2 rounded-full", offline ? "bg-[#F5C542]" : "bg-[#4ADE80]")} aria-hidden="true" />
                  {offline ? "Reconnecting…" : "Live chat"}
                </p>
              </div>
              <div ref={menuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((v) => !v)}
                  aria-label="Chat options"
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  className="grid size-10 place-items-center rounded-full transition-colors hover:bg-white/10"
                >
                  <Menu className="size-6" strokeWidth={2} />
                </button>
                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-12 z-10 w-60 overflow-hidden rounded-[14px] bg-white py-1.5 text-[14px] text-[#111315] shadow-[0_16px_40px_-8px_rgba(0,0,0,0.35)] ring-1 ring-black/10"
                  >
                    {contactLabel && (
                      <p className="border-b border-black/10 px-4 pb-2.5 pt-1.5 text-[12px] text-[#777]">
                        Replies go to <span className="font-semibold text-[#111315]">{contactLabel}</span>
                      </p>
                    )}
                    <a role="menuitem" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F3F3F3]">
                      <Send className="size-4 text-[#555]" aria-hidden="true" /> Message us on Telegram
                    </a>
                    <a role="menuitem" href={gmailComposeUrl(CONTACT.email)} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-[#F3F3F3]">
                      <Mail className="size-4 text-[#555]" aria-hidden="true" /> Email us
                    </a>
                    {contact && !editing && (
                      <button role="menuitem" type="button" onClick={startEditing} className="flex w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-[#F3F3F3]">
                        <PencilLine className="size-4 text-[#555]" aria-hidden="true" /> Change my details
                      </button>
                    )}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="grid size-10 place-items-center rounded-full transition-colors hover:bg-white/10"
              >
                <X className="size-6" strokeWidth={2} />
              </button>
            </div>

            {!contact ? (
              /* Before the first message: how to reply, and the message */
              <form onSubmit={submitIntro} className="flex-1 space-y-4 overflow-y-auto px-5 pb-5 pt-5" noValidate>
                <div>
                  <p className="text-[15px] text-[#3A3A3A]">Customer support</p>
                  <h2 className="mt-3 font-sans text-[21px] font-semibold leading-tight tracking-[-0.01em] text-[#111315]">Start a conversation</h2>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[#555]">
                    Send us a message and we&rsquo;ll reply right here in this chat.
                  </p>
                </div>
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-medium text-[#3A3A3A]">
                    Name <span className="font-normal text-[#8A8A8A]">(optional)</span>
                  </span>
                  <input type="text" autoComplete="name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className={cn(inputClass, "h-12")} />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-medium text-[#3A3A3A]">Email or Telegram</span>
                  <input
                    type="text"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@company.com or @username"
                    value={reply}
                    onChange={(e) => {
                      setReply(e.target.value);
                      setIntroError("");
                    }}
                    className={cn(inputClass, "h-12", introError && !reply.trim() && "ring-2 ring-[#C2262E]")}
                  />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-medium text-[#3A3A3A]">Message</span>
                  <textarea
                    rows={4}
                    placeholder="How can we help?"
                    value={draft}
                    onChange={(e) => {
                      setDraft(e.target.value);
                      setIntroError("");
                    }}
                    className={cn(inputClass, "resize-none py-3 leading-relaxed")}
                  />
                </label>
                {introError && (
                  <p className="flex items-start gap-1.5 text-[13px] font-medium text-[#C2262E]" role="alert">
                    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    {introError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={sendingIntro}
                  className="flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[#111315] text-[15px] font-semibold text-white transition-colors hover:bg-black disabled:opacity-60"
                >
                  {sendingIntro ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <SendHorizontal className="size-4" aria-hidden="true" />}
                  {sendingIntro ? "Starting chat…" : "Start chat"}
                </button>
                <p className="text-center text-[13px] text-[#777]">
                  Prefer Telegram?{" "}
                  <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-[#111315] underline underline-offset-2">
                    @{CONTACT.telegram}
                  </a>
                </p>
              </form>
            ) : editing ? (
              /* Change my details: name and how to reach the visitor, nothing else */
              <form onSubmit={saveDetails} className="flex-1 space-y-4 overflow-y-auto px-5 pb-5 pt-5" noValidate>
                <div>
                  <h2 className="font-sans text-[21px] font-semibold leading-tight tracking-[-0.01em] text-[#111315]">Your details</h2>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[#555]">
                    Update your name and how we can reach you. Your messages stay as they are.
                  </p>
                </div>
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-medium text-[#3A3A3A]">
                    Name <span className="font-normal text-[#8A8A8A]">(optional)</span>
                  </span>
                  <input type="text" autoComplete="name" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} className={cn(inputClass, "h-12")} />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-medium text-[#3A3A3A]">Email or Telegram</span>
                  <input
                    type="text"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@company.com or @username"
                    value={reply}
                    onChange={(e) => {
                      setReply(e.target.value);
                      setIntroError("");
                    }}
                    className={cn(inputClass, "h-12", introError && "ring-2 ring-[#C2262E]")}
                  />
                </label>
                {introError && (
                  <p className="flex items-start gap-1.5 text-[13px] font-medium text-[#C2262E]" role="alert">
                    <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    {introError}
                  </p>
                )}
                <div className="space-y-2.5 pt-1">
                  <button
                    type="submit"
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[#111315] text-[15px] font-semibold text-white transition-colors hover:bg-black"
                  >
                    <Check className="size-4" strokeWidth={2.5} aria-hidden="true" />
                    Save details
                  </button>
                  <button
                    type="button"
                    onClick={cancelEditing}
                    className="flex h-12 w-full items-center justify-center rounded-[12px] bg-white text-[15px] font-semibold text-[#111315] ring-1 ring-black/15 transition-colors hover:bg-[#F3F3F3]"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                {/* Conversation */}
                <div ref={listRef} onScroll={onScroll} className="flex-1 overflow-y-auto px-4 pb-4 pt-5" aria-live="polite" aria-relevant="additions">
                  {loadingOlder ? (
                    <p className="mb-4 flex justify-center text-[#9A9A9A]">
                      <LoaderCircle className="size-4 animate-spin" aria-label="Loading older messages" />
                    </p>
                  ) : (
                    !hasMoreOlder && <p className="mb-5 text-[15px] text-[#3A3A3A]">Customer support</p>
                  )}
                  {!loaded && (
                    <p className="flex items-center justify-center gap-2 py-6 text-[13px] text-[#9A9A9A]">
                      <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
                      Loading your messages…
                    </p>
                  )}
                  {loaded && items.length === 0 && (
                    <p className="py-10 text-center text-[14px] text-[#8A8A8A]">Send us a message and we&rsquo;ll reply right here.</p>
                  )}
                  <div>{items.map(renderItem)}</div>
                </div>

                {/* Composer */}
                <div className="shrink-0 border-t border-black/10 bg-white px-3 pb-3 pt-2.5">
                  {savedNote && (
                    <p className="mb-2 flex items-center gap-1.5 px-1 text-[12.5px] font-medium text-[#1F7A4D]" role="status">
                      <Check className="size-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
                      Details saved. Replies go to {contactLabel}.
                    </p>
                  )}
                  {sendError && pending.some((p) => p.failed) && (
                    <p className="mb-2 flex items-start gap-1.5 px-1 text-[12.5px] font-medium text-[#C2262E]" role="alert">
                      <CircleAlert className="mt-px size-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {sendError}{" "}
                        <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer" className="underline">
                          Open Telegram
                        </a>
                      </span>
                    </p>
                  )}
                  <div className="flex items-end gap-2">
                    <textarea
                      rows={1}
                      aria-label="Write a message"
                      placeholder="Type your message…"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={onComposerKey}
                      className="field-sizing-content max-h-32 min-h-11 flex-1 resize-none rounded-[22px] bg-[#F1F1F1] px-4 py-2.5 text-[15px] leading-relaxed text-[#111315] placeholder:text-[#8A8A8A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#111315]"
                    />
                    <button
                      type="button"
                      onClick={submitDraft}
                      disabled={!draft.trim()}
                      aria-label="Send message"
                      className="grid size-11 shrink-0 place-items-center rounded-full bg-[#111315] text-white transition-colors hover:bg-black disabled:bg-black/15 disabled:text-white"
                    >
                      <SendHorizontal className="size-5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </m.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-panel`}
        aria-label={open ? "Close chat" : "Open chat"}
        onClick={() => setOpen((v) => !v)}
        className={cn(open && "max-sm:hidden", "grid size-14 place-items-center rounded-full border-2 border-ink bg-red text-white shadow-nb transition-[translate,box-shadow,background-color] duration-150 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:bg-red-deep hover:shadow-nb-md active:translate-x-[2px] active:translate-y-[2px] active:shadow-none")}
      >
        {open ? <X className="size-6" strokeWidth={2.5} aria-hidden="true" /> : <MessageCircle className="size-6" strokeWidth={2.5} aria-hidden="true" />}
      </button>
    </div>
  );
}
