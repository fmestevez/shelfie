"use client";

import { type ReactNode, useState } from "react";
import type { Align, Orientation, OverflowMode } from "@/lib/packing";
import { type Mode, useStore } from "@/lib/store";
import { Field, MoreOptions, Range, Segmented } from "../ui";

const MAX_LOOKAHEAD = 40;
const MIN_OVERHANG = -40; // deeper than any shelf: everything against the back

function lookLabel(look: number) {
  if (look === 0) return "strict order";
  if (look >= MAX_LOOKAHEAD) return "pack as tight as possible";
  return `may skip ${look} games to fill gaps`;
}

function overhangLabel(cm: number) {
  if (cm <= MIN_OVERHANG) return "against the back";
  if (cm < 0) return `set back ${-cm} cm`;
  if (cm === 0) return "flush, no overhang";
  return `may stick out ${cm} cm`;
}

const MODE_HINT: Record<Mode, string> = {
  auto: "Shelfie packs every box, and they stay put.",
  physics: "Shelfie packs every box, then you can move, stack or throw them.",
  manual: "Every game starts on the floor and you place each box. Shelfie remembers where you put it.",
};

export function PackingTab() {
  const s = useStore();
  const look = Math.min(MAX_LOOKAHEAD, s.lookahead);
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <Field label="Placing the boxes" hint={MODE_HINT[s.mode]}>
        <Segmented<Mode>
          value={s.mode}
          options={[
            { value: "auto", label: "Fixed" },
            { value: "physics", label: "Movable" },
            { value: "manual", label: "By hand" },
          ]}
          onChange={(v) => {
            setConfirming(false);
            s.set({ mode: v, selectedId: null, hoveredId: null });
          }}
        />
      </Field>
      {s.mode !== "auto" && (
        <div className="rounded-lg bg-muted px-3 py-2 text-xs leading-snug text-muted-foreground">
          Drag a box to move it; it slides into a compartment when there&apos;s room. Drag empty
          space to move the camera.
          <span className="pointer-coarse:hidden">
            {" "}
            While you hold a box, <Kbd>R</Kbd> turns it and <Kbd>T</Kbd> stands it up or lays it down.
          </span>
        </div>
      )}
      {s.mode === "physics" && (
        <button
          type="button"
          onClick={s.resetPhysics}
          className="w-full rounded-lg bg-muted py-2 text-xs text-foreground hover:bg-accent"
        >
          Repack the shelves
        </button>
      )}
      {s.mode === "manual" &&
        (confirming ? (
          <div className="flex items-center gap-2 text-xs">
            <span className="flex-1 text-muted-foreground">Move every box back to the floor?</span>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="px-2 py-1 text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                s.resetPhysics();
                setConfirming(false);
              }}
              className="rounded-md bg-destructive px-2 py-1 font-semibold text-background"
            >
              Reset
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="w-full rounded-lg bg-muted py-2 text-xs text-foreground hover:bg-accent"
          >
            Put everything back on the floor
          </button>
        ))}
      {s.mode !== "manual" && (
        <>
          <Field
            label="Boxes stand or lie"
            hint={
              s.orientation === "mixed"
                ? "Stands big boxes up and stacks small ones, whichever fits more per compartment."
                : undefined
            }
          >
            <Segmented<Orientation>
              value={s.orientation}
              options={[
                { value: "vertical", label: "Upright" },
                { value: "horizontal", label: "Stacked" },
                { value: "mixed", label: "Mixed" },
              ]}
              onChange={(v) => s.set({ orientation: v })}
            />
          </Field>
          {s.orientation !== "horizontal" && (
            <Field label="Covers of upright boxes face">
              <Segmented
                value={s.facing}
                options={[
                  { value: "left", label: "← Left" },
                  { value: "right", label: "Right →" },
                ]}
                onChange={(v) => s.set({ facing: v })}
              />
            </Field>
          )}
          <Field label="In each compartment">
            <Segmented
              value={s.multiRow ? "multi" : "single"}
              options={[
                { value: "single", label: "One row" },
                { value: "multi", label: "Rows behind" },
              ]}
              onChange={(v) => s.set({ multiRow: v === "multi" })}
            />
          </Field>
          <Field label="Games that don't fit go">
            <Segmented<OverflowMode>
              value={s.overflow}
              options={[
                { value: "top", label: "On top" },
                { value: "floor", label: "On the floor" },
                { value: "top-floor", label: "Top, then floor" },
              ]}
              onChange={(v) => s.set({ overflow: v })}
            />
          </Field>
          <MoreOptions label="Spacing and alignment">
            <Field label={`Space between columns · ${s.spacing === 0 ? "none" : `${s.spacing} cm`}`}>
              <Range
                min={0}
                max={5}
                step={0.5}
                value={s.spacing}
                valueText={s.spacing === 0 ? "none" : `${s.spacing} centimetres`}
                onChange={(e) => s.set({ spacing: Number(e.target.value) })}
              />
            </Field>
            <Field label="Boxes in a compartment start from the">
              <Segmented<Align>
                value={s.align}
                options={[
                  { value: "left", label: "Left" },
                  { value: "center", label: "Centre" },
                  { value: "right", label: "Right" },
                ]}
                onChange={(v) => s.set({ align: v })}
              />
            </Field>
            <Field label={`Front edge · ${overhangLabel(s.overhang)}`}>
              <Range
                min={MIN_OVERHANG}
                max={10}
                step={1}
                value={s.overhang}
                valueText={overhangLabel(s.overhang)}
                onChange={(e) => s.set({ overhang: Number(e.target.value) })}
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>pushed back</span>
                <span>flush</span>
                <span>sticks out</span>
              </div>
            </Field>
            <Field label={`Order vs. space · ${lookLabel(look)}`}>
              <Range
                min={0}
                max={MAX_LOOKAHEAD}
                value={look}
                valueText={lookLabel(look)}
                onChange={(e) => {
                  const n = Number(e.target.value);
                  s.set({ lookahead: n >= MAX_LOOKAHEAD ? 10_000 : n }); // "unlimited"
                }}
              />
            </Field>
          </MoreOptions>
        </>
      )}
    </>
  );
}

function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="rounded bg-accent px-1 font-mono text-xs text-foreground">{children}</kbd>;
}
