"use client";

import { useId, useState } from "react";
import { loadCollection, loadDemo } from "@/lib/loadCollection";
import { useStore } from "@/lib/store";

/** Load a BoardGameGeek collection by username, or the demo. */
export function CollectionForm({ label, demo }: { label: string; demo: boolean }) {
  const busy = useStore((s) => !!s.progress);
  const [name, setName] = useState("");
  const id = useId();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) loadCollection(name.trim());
      }}
    >
      <label htmlFor={id} className="mb-1.5 block text-xs text-muted-foreground">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          id={id}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Username"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          className="min-w-0 flex-1 rounded-lg bg-background px-3 py-2 text-sm text-foreground outline-none ring-1 ring-input placeholder:text-muted-foreground focus:ring-2 focus:ring-ring"
        />
        <button
          type="submit"
          disabled={busy || !name.trim()}
          className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-40"
        >
          Load
        </button>
      </div>
      {demo && (
        <button
          type="button"
          disabled={busy}
          onClick={loadDemo}
          className="mt-2 py-1 text-xs text-primary underline-offset-2 hover:underline disabled:opacity-40"
        >
          Or try the demo collection
        </button>
      )}
    </form>
  );
}
