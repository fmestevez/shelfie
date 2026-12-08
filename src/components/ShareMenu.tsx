"use client";

import { Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { shareUrl } from "@/lib/share";
import { useStore } from "@/lib/store";
import { type ExportMode, sceneApi } from "./three/sceneApi";

/** Everything that leaves Shelfie: a link, or a picture. */
export function ShareMenu() {
  const [open, setOpen] = useState(false);
  const [link, setLink] = useState<string | null>(null);
  const username = useStore((s) => s.username);
  const set = useStore((s) => s.set);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const first = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    first.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, [open]);

  const copy = async () => {
    const url = shareUrl();
    try {
      await navigator.clipboard.writeText(url);
      setOpen(false);
      toggle.current?.focus();
      set({ notice: { text: "Link copied" } });
    } catch {
      // No clipboard access: show the link to copy by hand.
      setLink(url);
    }
  };
  const download = (mode: ExportMode) => {
    setOpen(false);
    toggle.current?.focus();
    const url = sceneApi.current?.exportImage(mode);
    if (!url) return;
    const a = document.createElement("a");
    a.href = url;
    a.download = `shelfie-${username || "collection"}-${mode === "all" ? "collection" : "view"}.png`;
    a.click();
  };
  const item = "block w-full px-3 py-2.5 text-left text-sm text-foreground hover:bg-accent focus:bg-accent";
  const hint = "block text-xs text-muted-foreground";

  return (
    <div
      ref={root}
      className="pointer-events-auto relative shrink-0"
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        setOpen(false);
        toggle.current?.focus();
      }}
    >
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        aria-controls="share-options"
        onClick={() => {
          setLink(null);
          setOpen(!open);
        }}
        className="flex h-10 items-center gap-2 rounded-lg bg-card/95 px-3 text-sm font-medium text-foreground shadow-lg ring-1 ring-border backdrop-blur hover:bg-accent"
      >
        <Share2 aria-hidden className="size-4" />
        Share
      </button>
      {open && (
        <div
          id="share-options"
          className="absolute right-0 top-full z-20 mt-1 w-64 overflow-hidden rounded-lg bg-popover shadow-xl ring-1 ring-border"
        >
          <button ref={first} type="button" onClick={copy} className={item}>
            Copy a link
            <span className={hint}>Opens these games and shelves for anyone</span>
          </button>
          {link && (
            <input
              readOnly
              autoFocus
              value={link}
              onFocus={(e) => e.target.select()}
              className="mx-3 mb-2 w-[calc(100%-1.5rem)] rounded-md bg-muted px-2 py-1 text-xs text-foreground"
              aria-label="Copy this link"
            />
          )}
          <button type="button" onClick={() => download("view")} className={item}>
            Save a picture of this view
            <span className={hint}>What you see now</span>
          </button>
          <button type="button" onClick={() => download("all")} className={item}>
            Save a picture of everything
            <span className={hint}>All shelves and piles, from the front</span>
          </button>
        </div>
      )}
    </div>
  );
}
