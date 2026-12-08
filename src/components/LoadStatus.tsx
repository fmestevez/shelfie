"use client";

import { useStore } from "@/lib/store";

/** Loading progress, and what went wrong if it failed. */
export function LoadStatus({ className = "" }: { className?: string }) {
  const progress = useStore((s) => s.progress);
  const error = useStore((s) => s.error);
  const set = useStore((s) => s.set);
  if (!progress && !error) return null;
  return (
    <div className={className}>
      {progress && (
        <div>
          <div className="mb-1 text-xs text-muted-foreground" aria-live="polite">
            {progress.message}
            {progress.total > 0 && ` · ${progress.done}/${progress.total}`}
          </div>
          <div
            className="h-1.5 overflow-hidden rounded bg-muted"
            role="progressbar"
            aria-label={progress.message}
            aria-valuemin={0}
            aria-valuemax={progress.total || undefined}
            aria-valuenow={progress.total ? progress.done : undefined}
          >
            <div
              className={`h-full bg-primary transition-all ${progress.total ? "" : "w-1/3 animate-pulse"}`}
              style={progress.total ? { width: `${(100 * progress.done) / progress.total}%` } : undefined}
            />
          </div>
        </div>
      )}
      {error && (
        <div role="alert" className="flex items-start justify-between gap-3 text-xs text-destructive">
          {error}
          <button type="button" onClick={() => set({ error: null })} className="shrink-0 underline">
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
