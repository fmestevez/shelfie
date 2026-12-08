"use client";

import { useMemo, useState } from "react";
import {
  AREA_OPTIONS,
  type AreaKey,
  GROUP_KEYS,
  type GroupKey,
  groupCounts,
  rankedValues,
  SORT_OPTIONS,
  type SortKey,
} from "@/lib/sorting";
import { useStore } from "@/lib/store";
import type { Game } from "@/lib/types";
import { Field, MoreOptions, Select, SortDirection, Toggle } from "../ui";

const GROUP_NOUN: Record<GroupKey, [string, string]> = {
  theme: ["theme", "themes"],
  category: ["category", "categories"],
  mechanic: ["mechanism", "mechanisms"],
  family: ["family", "families"],
  artist: ["artist", "artists"],
};

/**
 * Pick which themes (or mechanics) to group by, and rank them: each game goes under its highest-ranked
 * value, and the groups appear on the shelves in this order. Untouched, grouping stays automatic.
 */
function GroupChooser({ games, groupKey }: { games: Game[]; groupKey: GroupKey }) {
  const pref = useStore((s) => s.groupPrefs[groupKey]);
  const setPref = useStore((s) => s.setGroupPref);
  const counts = useMemo(() => groupCounts(games, groupKey), [games, groupKey]);
  const countOf = useMemo(() => new Map(counts.map((c) => [c.value, c.count])), [counts]);
  const order = rankedValues(counts, pref);
  const hidden = new Set(pref?.hidden ?? []);
  // Only count what's in this collection: a saved list can remember values from games since removed.
  const offCount = order.filter((v) => hidden.has(v)).length;
  const [filter, setFilter] = useState("");
  const [dragging, setDragging] = useState<string | null>(null);
  const [noun, nouns] = GROUP_NOUN[groupKey];

  const save = (o: string[], h: Set<string>) => setPref(groupKey, { order: o, hidden: [...h] });
  /** Move `v` to index `to` of the full order. */
  const moveTo = (v: string, to: number) => {
    const rest = order.filter((x) => x !== v);
    rest.splice(Math.max(0, Math.min(rest.length, to)), 0, v);
    save(rest, hidden);
  };
  const toggle = (v: string, on: boolean) => {
    const h = new Set(hidden);
    if (on) h.delete(v);
    else h.add(v);
    save(order, h);
  };
  const q = filter.trim().toLowerCase();
  const shown = q ? order.filter((v) => v.toLowerCase().includes(q)) : order;
  /** Tick or untick everything listed (just the filtered values while filtering). */
  const setAll = (on: boolean) => {
    const h = new Set(hidden);
    for (const v of shown) {
      if (on) h.delete(v);
      else h.add(v);
    }
    save(order, h);
  };
  const allOn = shown.every((v) => !hidden.has(v));
  const allOff = shown.every((v) => hidden.has(v));
  const which = q ? "shown" : "";
  const link = "rounded px-1 text-primary hover:underline disabled:text-muted-foreground/70 disabled:no-underline";
  const btn = "h-6 w-6 shrink-0 rounded text-muted-foreground hover:bg-accent hover:text-foreground disabled:opacity-25";

  return (
    <MoreOptions label={`Choose ${nouns}${pref ? ` · customised${offCount ? `, ${offCount} off` : ""}` : ""}`}>
      <p className="text-xs leading-snug text-muted-foreground">
        Untick the {nouns} you don&apos;t want to group by, and drag (or use ↑ ↓) to rank them. Each game goes under its
        highest-ranked {noun}, and groups appear on the shelves in this order.
      </p>
      <div className="flex gap-1.5">
        <input
          type="search"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={`Filter ${nouns}…`}
          aria-label={`Filter ${nouns}`}
          className="min-w-0 flex-1 rounded-md bg-background ring-1 ring-input px-2 py-1 text-xs text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring"
        />
        {pref && (
          <button
            type="button"
            onClick={() => setPref(groupKey, null)}
            className="shrink-0 rounded-md px-2 text-xs text-primary hover:underline"
          >
            Reset
          </button>
        )}
      </div>
      <div className="flex gap-3 text-xs">
        <button type="button" className={link} disabled={allOn || !shown.length} onClick={() => setAll(true)}>
          Select all {which}
        </button>
        <button type="button" className={link} disabled={allOff || !shown.length} onClick={() => setAll(false)}>
          Unselect all {which}
        </button>
      </div>
      <ol aria-label={`${nouns} in rank order`} className="max-h-72 space-y-0.5 overflow-y-auto pr-1 text-xs">
        {shown.map((v) => {
          const i = order.indexOf(v);
          const on = !hidden.has(v);
          return (
            <li
              key={v}
              draggable
              onDragStart={(e) => {
                setDragging(v);
                e.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                if (dragging && dragging !== v)
                  moveTo(
                    dragging,
                    order.filter((x) => x !== dragging).indexOf(v) + (order.indexOf(dragging) < i ? 1 : 0),
                  );
                setDragging(null);
              }}
              onDragEnd={() => setDragging(null)}
              className={`flex items-center gap-1.5 rounded-md px-1 py-0.5 ${dragging === v ? "bg-accent" : "hover:bg-accent"}`}
            >
              <span aria-hidden className="cursor-grab select-none text-muted-foreground/70">
                ⋮⋮
              </span>
              <span className="w-5 shrink-0 text-right tabular-nums text-muted-foreground">{i + 1}</span>
              <label
                className={`flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 ${on ? "text-foreground" : "text-muted-foreground line-through"}`}
              >
                <input
                  type="checkbox"
                  checked={on}
                  onChange={(e) => toggle(v, e.target.checked)}
                  className="accent-primary"
                />
                <span className="truncate">{v}</span>
              </label>
              <span className="shrink-0 tabular-nums text-muted-foreground" aria-label={`${countOf.get(v)} games`}>
                {countOf.get(v)}
              </span>
              <button
                type="button"
                className={btn}
                disabled={i === 0}
                onClick={() => moveTo(v, i - 1)}
                aria-label={`Move ${v} up`}
              >
                ↑
              </button>
              <button
                type="button"
                className={btn}
                disabled={i === order.length - 1}
                onClick={() => moveTo(v, i + 1)}
                aria-label={`Move ${v} down`}
              >
                ↓
              </button>
            </li>
          );
        })}
        {shown.length === 0 && <li className="px-1 py-1 text-muted-foreground">No {nouns} match.</li>}
      </ol>
    </MoreOptions>
  );
}

export function OrderTab({ games }: { games: Game[] }) {
  const s = useStore();
  const chooseable = GROUP_KEYS.filter((k) => k === s.areaBy || k === s.sortBy);
  return (
    <>
      <Field label="First, divide the shelves by" hint="For example, wargames apart from family games.">
        <div className="flex gap-1.5">
          <Select value={s.areaBy} onChange={(e) => s.set({ areaBy: e.target.value as AreaKey })}>
            {AREA_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </Select>
          {s.areaBy !== "none" && (
            <SortDirection
              label="Reverse the order of the parts"
              reversed={s.areaReversed}
              onChange={(v) => s.set({ areaReversed: v })}
            />
          )}
        </div>
      </Field>
      {s.areaBy !== "none" && (
        <Toggle
          label="Start each part in a new compartment"
          checked={s.separateAreas}
          onChange={(v) => s.set({ separateAreas: v })}
        />
      )}
      <Field label={s.areaBy === "none" ? "Sort games by" : "Then sort games by"}>
        <div className="flex gap-1.5">
          <Select value={s.sortBy} onChange={(e) => s.set({ sortBy: e.target.value as SortKey })}>
            {SORT_OPTIONS.map((o) => (
              <option key={o.key} value={o.key}>
                {o.label}
              </option>
            ))}
          </Select>
          <SortDirection
            label="Reverse the sort order"
            reversed={s.sortReversed}
            onChange={(v) => s.set({ sortReversed: v })}
          />
        </div>
      </Field>
      {chooseable.map((k) => (
        <GroupChooser key={k} games={games} groupKey={k} />
      ))}
      {s.mode === "manual" && (
        <div className="text-xs leading-snug text-muted-foreground">
          You are placing the boxes by hand, so this only sets the order of the piles on the floor.
        </div>
      )}
    </>
  );
}
