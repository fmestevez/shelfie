"use client";

import { type ReactNode, useState } from "react";
import { CUSTOM_SHELF_DEFAULTS, type CustomShelf, customCell, customShelfModel, SHELF_MODELS } from "@/lib/shelves";
import { useStore } from "@/lib/store";
import { Field, Segmented, Stepper, Toggle } from "../ui";

const CUSTOM_FIELDS: {
  key: keyof Omit<CustomShelf, "id" | "name" | "back">;
  label: string;
  step: string;
  int?: boolean;
}[] = [
  { key: "width", label: "Width", step: "0.5" },
  { key: "height", label: "Height", step: "0.5" },
  { key: "depth", label: "Depth", step: "0.5" },
  { key: "cols", label: "Columns", step: "1", int: true },
  { key: "rows", label: "Rows", step: "1", int: true },
  { key: "board", label: "Boards", step: "0.1" },
  { key: "plinth", label: "Plinth", step: "0.5" },
];

const newShelfId = () => `custom-${Date.now().toString(36)}`;
const round1 = (x: number) => Math.round(x * 10) / 10;

function CustomShelfEditor({ initial, onDone }: { initial: CustomShelf | null; onDone: () => void }) {
  const save = useStore((s) => s.saveCustomShelf);
  const [name, setName] = useState(initial?.name ?? CUSTOM_SHELF_DEFAULTS.name);
  const [back, setBack] = useState(initial?.back ?? CUSTOM_SHELF_DEFAULTS.back);
  const [draft, setDraft] = useState(() =>
    Object.fromEntries(CUSTOM_FIELDS.map((f) => [f.key, String((initial ?? CUSTOM_SHELF_DEFAULTS)[f.key])])),
  );

  const values = Object.fromEntries(CUSTOM_FIELDS.map((f) => [f.key, Number(draft[f.key])])) as Record<
    (typeof CUSTOM_FIELDS)[number]["key"],
    number
  >;
  const inRange =
    CUSTOM_FIELDS.every((f) => Number.isFinite(values[f.key]) && (!f.int || Number.isInteger(values[f.key]))) &&
    values.width <= 1000 &&
    values.height <= 400 &&
    values.depth <= 150 &&
    values.cols >= 1 &&
    values.cols <= 20 &&
    values.rows >= 1 &&
    values.rows <= 20 &&
    values.board >= 0.5 &&
    values.board <= 10 &&
    values.plinth >= 0;
  const shelf = { ...values, back };
  const cell = inRange ? customCell(shelf) : null;
  const input =
    "w-full min-w-0 rounded-md bg-background ring-1 ring-input px-2 py-1 text-xs tabular-nums text-foreground outline-none focus:ring-2 focus:ring-ring";

  return (
    <form
      className="space-y-2 rounded-lg bg-muted p-3 text-xs"
      onSubmit={(e) => {
        e.preventDefault();
        if (!cell) return;
        save({ id: initial?.id ?? newShelfId(), name: name.trim() || "Custom shelf", ...shelf });
        onDone();
      }}
    >
      <label className="block">
        <span className="mb-1 block text-muted-foreground">Name</span>
        <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} className={input} />
      </label>
      <div className="grid grid-cols-3 gap-2">
        {CUSTOM_FIELDS.map((f) => (
          <label key={f.key} className="block">
            <span className="mb-1 block text-muted-foreground">
              {f.label}
              {!f.int && " (cm)"}
            </span>
            <input
              type="number"
              inputMode={f.int ? "numeric" : "decimal"}
              step={f.step}
              min="0"
              value={draft[f.key]}
              onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
              className={input}
            />
          </label>
        ))}
      </div>
      <Toggle label="Back panel" checked={back} onChange={setBack} />
      <div className={cell ? "text-muted-foreground" : "text-destructive"}>
        {cell
          ? `${values.cols * values.rows} compartments of ${round1(cell.w)} × ${round1(cell.h)} cm, ${round1(cell.d)} cm deep`
          : "These measurements leave no room for compartments."}
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onDone} className="rounded-md px-2 py-1 text-muted-foreground hover:text-foreground">
          Cancel
        </button>
        <button
          type="submit"
          disabled={!cell}
          className="rounded-md bg-primary px-3 py-1 font-semibold text-primary-foreground disabled:opacity-30"
        >
          {initial ? "Save" : "Add shelf"}
        </button>
      </div>
    </form>
  );
}

function ShelfRow({
  name,
  description,
  action,
  children,
}: {
  name: string;
  description: string;
  action: ReactNode;
  children?: ReactNode;
}) {
  return (
    <li className="flex items-center justify-between gap-2">
      <div className="min-w-0">
        <div className="truncate text-sm text-foreground">{name}</div>
        <div className="text-xs text-muted-foreground">{description}</div>
        {children}
      </div>
      {action}
    </li>
  );
}

export function ShelvesTab() {
  const s = useStore();
  const hasBilly = s.shelves.some((x) => x.modelId.startsWith("billy") && x.count > 0);
  // null: closed, "new": adding, otherwise the id being edited.
  const [editing, setEditing] = useState<string | null>(null);
  const countOf = (id: string) => s.shelves.find((x) => x.modelId === id)?.count ?? 0;
  const models = [...SHELF_MODELS, ...s.customShelves.map(customShelfModel)];
  const used = models.filter((m) => countOf(m.id) > 0);
  const unused = models.filter((m) => countOf(m.id) === 0);

  const remove = (shelf: CustomShelf) => {
    const at = s.shelves.findIndex((x) => x.modelId === shelf.id);
    const selection = s.shelves[at];
    s.deleteCustomShelf(shelf.id);
    s.set({
      notice: {
        text: `${shelf.name} deleted`,
        undo: () => {
          const now = useStore.getState();
          now.set({
            customShelves: [...now.customShelves, shelf],
            shelves: selection ? [...now.shelves.slice(0, at), selection, ...now.shelves.slice(at)] : now.shelves,
          });
        },
      },
    });
  };

  const row = (m: (typeof models)[number], action: ReactNode) => {
    const custom = s.customShelves.find((c) => c.id === m.id);
    if (custom && editing === m.id)
      return (
        <li key={m.id}>
          <CustomShelfEditor initial={custom} onDone={() => setEditing(null)} />
        </li>
      );
    return (
      <ShelfRow key={m.id} name={m.name} description={m.description} action={action}>
        {custom && (
          <div className="mt-0.5 flex gap-3 text-xs">
            <button type="button" onClick={() => setEditing(m.id)} className="text-primary hover:underline">
              Edit
            </button>
            <button type="button" onClick={() => remove(custom)} className="text-destructive hover:underline">
              Delete
            </button>
          </div>
        )}
      </ShelfRow>
    );
  };

  return (
    <>
      {used.length > 0 ? (
        <ul aria-label="Your shelves" className="space-y-3">
          {used.map((m) =>
            row(m, <Stepper label={m.name} value={countOf(m.id)} onChange={(n) => s.setShelfCount(m.id, n)} />),
          )}
        </ul>
      ) : (
        <p className="text-sm text-muted-foreground">No shelves yet. Add one below.</p>
      )}
      {hasBilly && (
        <Field label="Compartments in each Billy" hint="Fewer compartments are taller.">
          <Segmented
            value={String(s.billyCompartments)}
            options={["4", "5", "6", "7"].map((v) => ({ value: v, label: v }))}
            onChange={(v) => s.set({ billyCompartments: Number(v) })}
          />
        </Field>
      )}
      <section className="space-y-3 border-t border-border pt-4">
        <h2 className="text-sm font-semibold text-foreground">Add a shelf</h2>
        <ul className="space-y-3">
          {unused.map((m) =>
            row(
              m,
              <button
                type="button"
                aria-label={`Add ${m.name}`}
                onClick={() => s.setShelfCount(m.id, 1)}
                className="shrink-0 rounded-md bg-muted px-3 py-1.5 text-xs text-foreground hover:bg-accent"
              >
                Add
              </button>,
            ),
          )}
        </ul>
        {editing === "new" ? (
          <CustomShelfEditor initial={null} onDone={() => setEditing(null)} />
        ) : (
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="w-full rounded-lg border border-dashed border-input py-2 text-xs text-foreground hover:border-primary"
          >
            Use your own measurements
          </button>
        )}
      </section>
    </>
  );
}
