"use client";

import type { VisualId } from "@/data/services";
import { ThreadVisual } from "./thread-visual";
import { IntelVisual } from "./intel-visual";
import { ExtensionStoreVisual } from "./extension-store-visual";
import { QnaVisual } from "./qna-visual";
import { TgAdsVisual } from "./tg-ads-visual";
import { WarmupVisual } from "./warmup-visual";
import { ExtPopupVisual } from "./ext-popup-visual";

const visuals = {
  thread: ThreadVisual,
  intel: IntelVisual,
  "extension-store": ExtensionStoreVisual,
  qna: QnaVisual,
  "tg-ads": TgAdsVisual,
  warmup: WarmupVisual,
  "ext-popup": ExtPopupVisual,
} satisfies Record<VisualId, React.ComponentType<{ variant?: "card" | "full" }>>;

export function ServiceVisual({ id, variant = "card" }: { id: VisualId; variant?: "card" | "full" }) {
  const Visual = visuals[id];
  return <Visual variant={variant} />;
}
