"use client";

import { type EnvironmentId, useStore } from "@/lib/store";
import { ENVIRONMENTS } from "../three/Room";
import { Field, Segmented, Toggle } from "../ui";

export function LookTab() {
  const s = useStore();
  return (
    <>
      <Field label="Room">
        <div className="grid grid-cols-2 gap-1.5">
          {(Object.keys(ENVIRONMENTS) as EnvironmentId[]).map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={s.environment === id}
              onClick={() => s.set({ environment: id })}
              className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition ${
                s.environment === id
                  ? "bg-accent text-foreground ring-1 ring-primary"
                  : "bg-muted text-muted-foreground hover:bg-accent"
              }`}
            >
              <span className="h-4 w-4 shrink-0 rounded" style={{ background: ENVIRONMENTS[id].background }} />
              {ENVIRONMENTS[id].label}
            </button>
          ))}
        </div>
      </Field>
      <Field label="Shelf finish">
        <Segmented
          value={s.finish}
          options={[
            { value: "white", label: "White" },
            { value: "black", label: "Black-brown" },
            { value: "oak", label: "Oak" },
          ]}
          onChange={(v) => s.set({ finish: v })}
        />
      </Field>
      <Field label="Boxes">
        <div className="space-y-2.5">
          <Toggle label="Box art" checked={s.showArt} onChange={(v) => s.set({ showArt: v })} />
          <Toggle label="Titles on boxes" checked={s.showTitles} onChange={(v) => s.set({ showTitles: v })} />
          {s.showArt && (
            <Toggle
              label="Sharper box art"
              hint="A much bigger download that needs more memory. It can be slow or crash on phones."
              checked={s.hdTextures}
              onChange={(v) => s.set({ hdTextures: v })}
            />
          )}
        </div>
      </Field>
    </>
  );
}
