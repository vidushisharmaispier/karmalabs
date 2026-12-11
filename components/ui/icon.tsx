import {
  AtSign,
  BadgeCheck,
  Bell,
  BrainCircuit,
  CircleHelp,
  Coins,
  Compass,
  Crosshair,
  Database,
  Download,
  Eye,
  Flame,
  FolderKanban,
  Hash,
  LayoutDashboard,
  LayoutList,
  Layers,
  Megaphone,
  MessagesSquare,
  PenLine,
  Puzzle,
  Radar,
  ReceiptText,
  Reply,
  Search,
  ShieldCheck,
  Split,
  Target,
  TrendingUp,
  UserPlus,
  Users,
  Wallet,
  Workflow,
  type LucideProps,
} from "lucide-react";

/**
 * Icons are referenced by name in data files so that data can be passed
 * between server and client components (component functions can’t be).
 */
const icons = {
  search: Search,
  radar: Radar,
  reply: Reply,
  megaphone: Megaphone,
  users: Users,
  shield: ShieldCheck,
  database: Database,
  crosshair: Crosshair,
  messages: MessagesSquare,
  hash: Hash,
  trending: TrendingUp,
  compass: Compass,
  layers: Layers,
  target: Target,
  help: CircleHelp,
  pen: PenLine,
  badge: BadgeCheck,
  eye: Eye,
  wallet: Wallet,
  coins: Coins,
  "user-plus": UserPlus,
  receipt: ReceiptText,
  flame: Flame,
  list: LayoutList,
  workflow: Workflow,
  dashboard: LayoutDashboard,
  download: Download,
  at: AtSign,
  folders: FolderKanban,
  split: Split,
  bell: Bell,
  puzzle: Puzzle,
  brain: BrainCircuit,
} as const;

export type IconName = keyof typeof icons;

export function Icon({ name, ...props }: { name: IconName } & LucideProps) {
  const Component = icons[name];
  return <Component aria-hidden="true" strokeWidth={2.25} {...props} />;
}
