"use client";

import { useEffect, useState } from "react";
import { addGameFromBgg, loadCollection } from "@/lib/loadCollection";
import { editsOf, useStore } from "@/lib/store";
import type { Game, SearchResult } from "@/lib/types";
import { CollectionForm } from "../CollectionForm";
import { Field, MoreOptions, Toggle } from "../ui";

export function GamesTab({ games }: { games: Game[] }) {
  const s = useStore();
  const demo = s.username === "demo";
  const [switching, setSwitching] = useState(false);
  const expansions = games.filter((g) => g.isExpansion).length;

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-foreground">
            {demo ? "Demo collection" : `${s.username}’s collection`}
          </div>
          <div className="text-xs text-muted-foreground">
            {games.length} {games.length === 1 ? "game" : "games"}
            {expansions > 0 && `, ${expansions} of them expansions`}
          </div>
        </div>
        {!demo && (
          <div className="flex shrink-0 gap-3 text-xs">
            <button
              type="button"
              disabled={!!s.progress}
              onClick={() => loadCollection(s.username)}
              title="Get the latest from BoardGameGeek"
              className="py-1 text-primary hover:underline disabled:opacity-40"
            >
              Reload
            </button>
            <button
              type="button"
              aria-expanded={switching}
              onClick={() => setSwitching(!switching)}
              className="py-1 text-primary hover:underline"
            >
              {switching ? "Cancel" : "Switch"}
            </button>
          </div>
        )}
      </div>
      {(demo || switching) && (
        <CollectionForm label={demo ? "Load your own from BoardGameGeek" : "Load another from BoardGameGeek"} demo={!demo} />
      )}
      <Toggle
        label="Include expansions"
        checked={s.includeExpansions}
        onChange={(v) => s.set({ includeExpansions: v })}
      />
      <AddGame />
      <EditsSummary />
      <BoxSizes games={games} />
    </>
  );
}

function BoxSizes({ games }: { games: Game[] }) {
  const count = (...sources: Game["dimsSource"][]) => games.filter((g) => sources.includes(g.dimsSource)).length;
  const rows: [string, number][] = [
    ["The version you own", count("selected-version")],
    ["The latest version with a size", count("latest-version")],
    ["Set by you", count("chosen-version", "custom")],
    ["Unknown, so 30 × 21 × 7 cm", count("default")],
  ];
  return (
    <MoreOptions label="Where box sizes come from">
      <dl className="space-y-1 text-xs">
        {rows
          .filter(([, n]) => n > 0)
          .map(([label, n]) => (
            <div key={label} className="flex justify-between gap-2">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="tabular-nums text-foreground">{n}</dd>
            </div>
          ))}
      </dl>
      <p className="text-xs leading-snug text-muted-foreground">Select a box on the shelves to correct its size.</p>
    </MoreOptions>
  );
}

function AddGame() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<SearchResult[] | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (q.trim().length < 2) return;
    let alive = true;
    const t = setTimeout(async () => {
      const res = await fetch(`/api/bgg/search?q=${encodeURIComponent(q.trim())}`);
      const body = await res.json().catch(() => ({}));
      if (!alive) return;
      setError(res.ok ? null : (body.error ?? "Search failed"));
      setResults(body.results ?? []);
    }, 350);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [q]);

  return (
    <Field label="Add a game you don't own yet">
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          if (e.target.value.trim().length < 2) setResults(null);
        }}
        placeholder="Search BoardGameGeek…"
        type="search"
        aria-label="Search BoardGameGeek for a game to add"
        className="w-full rounded-lg bg-background ring-1 ring-input px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-ring"
      />
      {error && <div className="mt-1 text-xs text-destructive">{error}</div>}
      {results && q.trim().length >= 2 && (
        <ul className="mt-1 max-h-52 overflow-y-auto rounded-lg bg-muted text-xs">
          {results.length === 0 && <li className="px-3 py-2 text-muted-foreground">No matches</li>}
          {results.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                disabled={busy !== null}
                onClick={async () => {
                  setBusy(r.id);
                  try {
                    await addGameFromBgg(r);
                    setQ("");
                    setResults(null);
                  } catch (e) {
                    setError(e instanceof Error ? e.message : String(e));
                  } finally {
                    setBusy(null);
                  }
                }}
                className="flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left text-foreground hover:bg-accent disabled:opacity-50"
              >
                <span className="truncate">
                  {r.name}
                  {r.type === "boardgameexpansion" && <span className="text-muted-foreground"> · expansion</span>}
                </span>
                <span className="shrink-0 text-muted-foreground">{busy === r.id ? "adding…" : (r.year ?? "")}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Field>
  );
}

function EditsSummary() {
  const s = useStore();
  const edits = editsOf(s);
  const overrides = Object.entries(edits.overrides);
  const resized = overrides.filter(([, o]) => o.dims || o.versionId);
  const regrouped = overrides.filter(([, o]) => o.groups);
  if (!edits.removed.length && !edits.added.length && !overrides.length) return null;
  const NO_SIZE = {
    versionId: undefined,
    versionName: undefined,
    dims: undefined,
    dimsSource: undefined,
    image: undefined,
    thumbnail: undefined,
  };
  const nameOf = (collId: number) =>
    [...s.games, ...edits.added].find((g) => g.collId === collId)?.name ?? `#${collId}`;

  return (
    <details className="text-xs text-muted-foreground">
      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
        Your changes:{" "}
        {[
          edits.added.length && `${edits.added.length} added`,
          edits.removed.length && `${edits.removed.length} removed`,
          resized.length && `${resized.length} resized`,
          regrouped.length && `${regrouped.length} regrouped`,
        ]
          .filter(Boolean)
          .join(", ")}
      </summary>
      <ul className="mt-2 max-h-48 space-y-1 overflow-y-auto pr-1">
        {edits.added.map((g) => (
          <li key={g.collId} className="flex justify-between gap-2">
            <button
              type="button"
              className="truncate text-left hover:text-foreground"
              onClick={() => s.set({ selectedId: g.collId })}
            >
              + {g.name}
            </button>
            <button
              type="button"
              className="shrink-0 text-destructive hover:underline"
              onClick={() => s.removeGame(g.collId)}
            >
              remove
            </button>
          </li>
        ))}
        {edits.removed.map((id) => (
          <li key={id} className="flex justify-between gap-2">
            <span className="truncate text-muted-foreground line-through">{nameOf(id)}</span>
            <button type="button" className="shrink-0 text-primary hover:underline" onClick={() => s.restoreGame(id)}>
              restore
            </button>
          </li>
        ))}
        {resized.map(([id]) => (
          <li key={`size-${id}`} className="flex justify-between gap-2">
            <button
              type="button"
              className="truncate text-left hover:text-foreground"
              onClick={() => s.set({ selectedId: Number(id) })}
            >
              ↔ {nameOf(Number(id))}
            </button>
            <button
              type="button"
              className="shrink-0 text-primary hover:underline"
              onClick={() => s.overrideGame(Number(id), NO_SIZE)}
            >
              reset size
            </button>
          </li>
        ))}
        {regrouped.map(([id, o]) => (
          <li key={`group-${id}`} className="flex justify-between gap-2">
            <button
              type="button"
              className="truncate text-left hover:text-foreground"
              onClick={() => s.set({ selectedId: Number(id) })}
            >
              ⇢ {nameOf(Number(id))}: {Object.values(o.groups ?? {}).join(", ")}
            </button>
            <button
              type="button"
              className="shrink-0 text-primary hover:underline"
              onClick={() => s.overrideGame(Number(id), { groups: undefined })}
            >
              reset group
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}
