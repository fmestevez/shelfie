"use client";

import { useEffect, useMemo, useState } from "react";
import { computeColors, loadCollection } from "@/lib/loadCollection";
import { useShallow } from "zustand/react/shallow";
import { manualBodies, packedBodies } from "@/lib/bodies";
import { computeLayout } from "@/lib/packing";
import { sortGames } from "@/lib/sorting";
import { applyEdits } from "@/lib/edits";
import { applyShareLink } from "@/lib/share";
import { editsOf, GAMES_VERSION, useStore } from "@/lib/store";
import { Scene } from "./three/Scene";
import { CameraPad } from "./CameraPad";
import { FindGame } from "./FindGame";
import { SelectedGame } from "./SelectedGame";
import { Sidebar } from "./Sidebar";

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const onChange = () => setMatches(m.matches);
    m.addEventListener("change", onChange);
    return () => m.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

function useLayout() {
  const s = useStore(
    useShallow((s) => ({
      games: s.games,
      edits: editsOf(s),
      colors: s.colors,
      includeExpansions: s.includeExpansions,
      sortBy: s.sortBy,
      areaBy: s.areaBy,
      areaReversed: s.areaReversed,
      sortReversed: s.sortReversed,
      groupPrefs: s.groupPrefs,
      separateAreas: s.separateAreas,
      overhang: s.overhang,
      spacing: s.spacing,
      align: s.align,
      shelves: s.shelves,
      customShelves: s.customShelves,
      billyCompartments: s.billyCompartments,
      orientation: s.orientation,
      facing: s.facing,
      multiRow: s.multiRow,
      lookahead: s.lookahead,
      overflow: s.overflow,
    })),
  );

  const games = useMemo(() => {
    const all = applyEdits(s.games, s.edits);
    return s.includeExpansions ? all : all.filter((g) => !g.isExpansion);
  }, [s.games, s.edits, s.includeExpansions]);
  // Colours only matter for colour sorting; avoid re-sorting as they stream in otherwise.
  const colorsForSort = s.sortBy === "color" || s.areaBy === "color" ? s.colors : null;
  const sorted = useMemo(
    () =>
      sortGames(
        games,
        s.areaBy,
        s.sortBy,
        colorsForSort ?? {},
        { area: s.areaReversed, sort: s.sortReversed },
        s.groupPrefs,
      ),
    [games, s.areaBy, s.sortBy, colorsForSort, s.areaReversed, s.sortReversed, s.groupPrefs],
  );
  const layout = useMemo(
    () =>
      computeLayout(sorted, {
        shelves: s.shelves,
        customShelves: s.customShelves,
        billyCompartments: s.billyCompartments,
        orientation: s.orientation,
        facing: s.facing,
        multiRow: s.multiRow,
        lookahead: s.lookahead,
        overflow: s.overflow,
        separateAreas: s.separateAreas,
        overhang: s.overhang,
        spacing: s.spacing,
        align: s.align,
        keepOrder: s.sortBy === "color",
      }),
    [
      sorted,
      s.shelves,
      s.customShelves,
      s.billyCompartments,
      s.orientation,
      s.facing,
      s.multiRow,
      s.lookahead,
      s.overflow,
      s.separateAreas,
      s.overhang,
      s.spacing,
      s.align,
      s.sortBy,
    ],
  );
  const mode = useStore((s) => s.mode);
  const seed = useStore((s) => s.physicsSeed);
  const username = useStore((s) => s.username);
  const bodies = useMemo(() => {
    if (mode === "physics") return packedBodies(layout);
    if (mode !== "manual") return null;
    // Saved poses are read once per world: the world itself is the live state, and saves shouldn't rebuild it.
    return manualBodies(sorted, useStore.getState().manual[username], s.facing, layout.width);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seed rebuilds the world on reset
  }, [mode, layout, sorted, username, s.facing, seed]);
  return { games, sorted, layout, bodies };
}

export default function App() {
  const { games, sorted, layout, bodies } = useLayout();
  // Everything that's in the scene: where the packer put it, or the boxes physics and manual mode move around.
  const findable = useMemo(
    () => (bodies ? bodies.map((b) => ({ sg: b.sg })) : layout.placements.map((p) => ({ sg: p.sg, area: p.area }))),
    [bodies, layout],
  );
  const [open, setOpen] = useState(true);
  const wide = useMediaQuery("(min-width: 768px)");

  // Picking a version can change the box art; analyse any art we haven't seen.
  useEffect(() => {
    if (useStore.getState().gamesVersion === GAMES_VERSION) computeColors(games);
  }, [games]);

  useEffect(() => {
    if (applyShareLink()) return;
    const { games, username, gamesVersion } = useStore.getState();
    // Collections saved by an older version of the app are refetched once.
    if (username && username !== "demo" && games.length && gamesVersion !== GAMES_VERSION) loadCollection(username);
  }, []);

  return (
    <div className="relative flex min-h-0 w-full flex-1 overflow-hidden bg-background">
      <aside
        id="settings-panel"
        aria-label="Settings"
        // Off-screen on phones when closed: keep it out of the tab order too.
        inert={!open && !wide}
        className={`absolute inset-y-0 left-0 z-10 w-80 max-w-[85vw] overflow-y-auto bg-card/95 backdrop-blur transition-transform md:relative md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <Sidebar games={games} sorted={sorted} layout={layout} />
      </aside>
      <main className="relative min-w-0 flex-1">
        <div
          role="img"
          aria-label={`3D view of ${findable.length} games on your shelves. Use “Find a game” to select one.`}
          className="absolute inset-0"
        >
          <Scene layout={layout} bodies={bodies} />
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="settings-panel"
          onClick={() => setOpen((o) => !o)}
          className="absolute left-3 top-3 z-20 rounded-lg bg-card/95 px-3 py-1.5 text-xs text-foreground shadow md:hidden"
        >
          {open ? "Hide settings" : "Settings"}
        </button>
        <FindGame games={findable} panelOpen={open} />
        <SelectedGame layout={layout} bodies={bodies} />
        {/* On phones it would cover the open settings panel. */}
        {(wide || !open) && <CameraPad />}
      </main>
    </div>
  );
}
