"use client";

import { ArrowDownAZ, Dices, LayoutGrid, type LucideIcon, Package, Palette } from "lucide-react";
import { useRef } from "react";
import { REPO_URL } from "@/lib/site";
import type { Game } from "@/lib/types";
import { Credit } from "./Credit";
import { GamesTab } from "./panel/GamesTab";
import { LookTab } from "./panel/LookTab";
import { OrderTab } from "./panel/OrderTab";
import { PackingTab } from "./panel/PackingTab";
import { ShelvesTab } from "./panel/ShelvesTab";

const TABS = [
  { id: "games", label: "Games", icon: Dices },
  { id: "shelves", label: "Shelves", icon: LayoutGrid },
  { id: "order", label: "Order", icon: ArrowDownAZ },
  { id: "packing", label: "Packing", icon: Package },
  { id: "look", label: "Look", icon: Palette },
] as const satisfies { id: string; label: string; icon: LucideIcon }[];

export type TabId = (typeof TABS)[number]["id"];

/**
 * The settings, one tab at a time. Beside the shelves on wide screens; on phones the tabs are a bar at the
 * bottom, and the open one takes the lower half so the shelves stay in view.
 */
export function Panel({
  games,
  tab,
  open,
  onTab,
}: {
  games: Game[];
  tab: TabId;
  open: boolean;
  /** Called with the current tab too: on phones that closes it. */
  onTab: (tab: TabId) => void;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = TABS.findIndex((t) => t.id === tab);
  const move = (to: number) => {
    const i = (to + TABS.length) % TABS.length;
    if (i !== current) onTab(TABS[i].id);
    refs.current[i]?.focus();
  };

  return (
    <aside
      aria-label="Settings"
      className="z-10 flex shrink-0 flex-col border-t border-border bg-card md:order-first md:w-80 md:border-r md:border-t-0"
    >
      <h1 className="sr-only">Shelfie</h1>
      <div
        role="tablist"
        aria-label="Settings"
        className="order-last flex shrink-0 border-t border-border pb-[env(safe-area-inset-bottom)] md:order-none md:border-b md:border-t-0 md:px-1 md:pb-0"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(current + 1);
          else if (e.key === "ArrowLeft") move(current - 1);
          else if (e.key === "Home") move(0);
          else if (e.key === "End") move(TABS.length - 1);
          else return;
          e.preventDefault();
        }}
      >
        {TABS.map(({ id, label, icon: Icon }, i) => {
          const selected = open && id === tab;
          return (
            <button
              key={id}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${id}`}
              aria-selected={selected}
              aria-controls={selected ? "settings-panel" : undefined}
              tabIndex={id === tab ? 0 : -1}
              onClick={() => onTab(id)}
              className={`flex flex-1 flex-col items-center gap-1 border-t-2 py-2 text-xs md:border-b-2 md:border-t-0 ${
                selected
                  ? "border-primary font-semibold text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon aria-hidden className="size-5" />
              {label}
            </button>
          );
        })}
      </div>
      {open && (
        <div
          key={tab}
          id="settings-panel"
          role="tabpanel"
          aria-labelledby={`tab-${tab}`}
          className="flex h-[45dvh] flex-col overflow-y-auto overscroll-contain md:h-auto md:min-h-0 md:flex-1"
        >
          <div className="space-y-4 p-4">
            {tab === "games" && <GamesTab games={games} />}
            {tab === "shelves" && <ShelvesTab />}
            {tab === "order" && <OrderTab games={games} />}
            {tab === "packing" && <PackingTab />}
            {tab === "look" && <LookTab />}
          </div>
          <footer className="mt-auto space-y-1 px-4 py-4 text-center text-xs text-muted-foreground">
            <p>
              Free and open source:{" "}
              <a href={REPO_URL} target="_blank" rel="noopener" className="underline hover:text-foreground">
                view the code on GitHub
              </a>
            </p>
            <Credit />
          </footer>
        </div>
      )}
    </aside>
  );
}
