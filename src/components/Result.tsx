"use client";

import { ChevronUp } from "lucide-react";
import { useEffect, useRef } from "react";
import { manualStats } from "@/lib/bodies";
import type { Layout } from "@/lib/packing";
import type { SortedGame } from "@/lib/sorting";
import { useStore } from "@/lib/store";

/** How much fitted, always in view; opens to show the order on the shelves. */
export function Result({ layout, sorted }: { layout: Layout; sorted: SortedGame[] }) {
  const root = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key !== "Escape" : root.current?.contains(e.target as Node)) return;
      root.current?.removeAttribute("open");
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
    };
  }, []);
  const mode = useStore((s) => s.mode);
  const poses = useStore((s) => s.manual[s.username]);
  const manual = mode === "manual";
  const stats = manual ? manualStats(sorted, poses, layout.shelves) : layout.stats;
  const unplaced = manual ? [] : layout.unplaced;
  const groups: { area: string; name: string; count: number }[] = [];
  for (const p of manual ? [] : layout.placements) {
    const { area, group } = p.sg;
    const last = groups.at(-1);
    if (last && last.name === group && last.area === area) last.count++;
    else groups.push({ area, name: group, count: 1 });
  }
  const set = useStore((s) => s.set);
  const onShelves = `${stats.onShelf} on the shelves`;
  const elsewhere = [
    stats.onTop && `${stats.onTop} on top`,
    stats.onFloor && `${stats.onFloor} on the floor`,
    unplaced.length && `${unplaced.length} left out`,
  ].filter(Boolean);

  return (
    <details
      ref={root}
      className="group pointer-events-auto absolute bottom-3 left-3 z-10 flex max-w-[min(20rem,calc(100%-5rem))] flex-col rounded-xl bg-card/95 text-xs text-foreground shadow-lg ring-1 ring-border backdrop-blur md:bottom-4 md:left-4"
    >
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-semibold">
            {onShelves}, {Math.round(stats.fill * 100)}% full
          </span>
          {elsewhere.length > 0 && <span className="block text-muted-foreground">{elsewhere.join(", ")}</span>}
        </span>
        <ChevronUp aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="space-y-3 border-t border-border px-3 py-3">
      {unplaced.length > 0 && (
        <div className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive">
          {unplaced.length} didn&apos;t fit anywhere:{" "}
          {unplaced
            .slice(0, 6)
            .map((u) => u.game.name)
            .join(", ")}
          {unplaced.length > 6 && "…"}
        </div>
      )}
        {groups.length > 0 ? (
          <>
            <h2 className="font-semibold">Order on the shelves</h2>
          <ol className="max-h-[40vh] space-y-0.5 overflow-y-auto pr-1">
            {groups.map((g, i) => (
              <li key={i}>
                {g.area && g.area !== groups[i - 1]?.area && (
                  <div className="mb-0.5 text-xs font-semibold uppercase tracking-wider text-primary first:mt-0">
                    {g.area}
                  </div>
                )}
                <div className="flex justify-between gap-2">
                  <button
                    type="button"
                    className="truncate text-left hover:text-foreground"
                    onClick={() => {
                      const p = layout.placements.find((x) => x.sg.group === g.name && x.sg.area === g.area);
                      if (p) set({ selectedId: p.sg.game.collId });
                    }}
                  >
                    {g.name}
                  </button>
                  <span className="tabular-nums text-muted-foreground">{g.count}</span>
                </div>
              </li>
            ))}
          </ol>
          </>
        ) : (
          <p className="text-muted-foreground">Counted from where you placed the boxes.</p>
        )}
      </div>
    </details>
  );
}
