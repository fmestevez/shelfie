"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";

const SHOWN_FOR = 8000;

export function NoticeBar() {
  const notice = useStore((s) => s.notice);
  // An error appears in the same place on phones, and matters more.
  const error = useStore((s) => s.error);
  const set = useStore((s) => s.set);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => set({ notice: null }), SHOWN_FOR);
    return () => clearTimeout(t);
  }, [notice, set]);
  return (
    <div
      role="status"
      className="pointer-events-none absolute inset-x-3 top-16 z-20 flex justify-center md:bottom-6 md:top-auto md:px-64"
    >
      {notice && !error && (
        <div className="pointer-events-auto flex items-center gap-4 rounded-xl bg-foreground px-4 py-2.5 text-sm text-background shadow-xl">
          {notice.text}
          <button
            type="button"
            onClick={() => {
              notice.undo?.();
              set({ notice: null });
            }}
            className="shrink-0 font-semibold underline underline-offset-2"
          >
            {notice.undo ? "Undo" : "Got it"}
          </button>
        </div>
      )}
    </div>
  );
}
