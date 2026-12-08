"use client";

import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ChevronsDown,
  ChevronsUp,
  Maximize,
  Minus,
  Move,
  Plus,
  RotateCcw,
  RotateCw,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { sceneApi } from "./three/sceneApi";

const ORBIT = Math.PI / 16;
const TILT = Math.PI / 24;
const BUTTON =
  "grid size-10 select-none place-items-center rounded-lg text-foreground shadow ring-1 ring-border backdrop-blur hover:bg-accent";

/** A button that repeats its action while held, for touch screens. */
function PadButton({ label, onPress, children }: { label: string; onPress: () => void; children: ReactNode }) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);

  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onPointerDown={(e) => {
        e.preventDefault();
        onPress();
        const repeat = (delay: number) => {
          timer.current = setTimeout(() => {
            onPress();
            repeat(110);
          }, delay);
        };
        repeat(350);
      }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPress();
        }
      }}
      className={`${BUTTON} touch-none bg-card/95 active:bg-primary active:text-primary-foreground`}
    >
      {children}
    </button>
  );
}

export function CameraPad() {
  const [more, setMore] = useState(false);
  const api = () => sceneApi.current;
  const icon = "size-5";
  return (
    <div
      className="pointer-events-auto absolute bottom-3 right-3 z-10 flex items-end gap-1.5 md:bottom-4 md:right-4"
      role="toolbar"
      aria-label="Camera controls"
    >
      {more && (
        <div id="camera-more" className="mb-14 grid grid-cols-3 gap-1.5 md:mb-0">
          <PadButton label="Turn left" onPress={() => api()?.orbit(-ORBIT, 0)}>
            <RotateCcw className={icon} />
          </PadButton>
          <PadButton label="Move up" onPress={() => api()?.pan(0, 1)}>
            <ArrowUp className={icon} />
          </PadButton>
          <PadButton label="Turn right" onPress={() => api()?.orbit(ORBIT, 0)}>
            <RotateCw className={icon} />
          </PadButton>
          <PadButton label="Move left" onPress={() => api()?.pan(-1, 0)}>
            <ArrowLeft className={icon} />
          </PadButton>
          <PadButton label="Move down" onPress={() => api()?.pan(0, -1)}>
            <ArrowDown className={icon} />
          </PadButton>
          <PadButton label="Move right" onPress={() => api()?.pan(1, 0)}>
            <ArrowRight className={icon} />
          </PadButton>
          <PadButton label="Look from higher" onPress={() => api()?.orbit(0, -TILT)}>
            <ChevronsUp className={icon} />
          </PadButton>
          <PadButton label="Look from lower" onPress={() => api()?.orbit(0, TILT)}>
            <ChevronsDown className={icon} />
          </PadButton>
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <button
          type="button"
          aria-label="Move and turn the camera"
          title="Move and turn the camera"
          aria-expanded={more}
          aria-controls={more ? "camera-more" : undefined}
          onClick={() => setMore(!more)}
          className={`${BUTTON} ${more ? "bg-accent" : "bg-card/95"}`}
        >
          <Move className={icon} />
        </button>
        <PadButton label="Show all shelves" onPress={() => api()?.fit()}>
          <Maximize className={icon} />
        </PadButton>
        <PadButton label="Zoom in" onPress={() => api()?.zoom(0.85)}>
          <Plus className={icon} />
        </PadButton>
        <PadButton label="Zoom out" onPress={() => api()?.zoom(1 / 0.85)}>
          <Minus className={icon} />
        </PadButton>
      </div>
    </div>
  );
}
