"use client";

import * as React from "react";

type ParallaxMode = "viewport" | "hero";

interface ParallaxEntry {
  node: HTMLDivElement;
  offset: number;
  mode: ParallaxMode;
  lastY: number;
}

const HERO_SCROLL_RANGE = 560;
const entries = new Set<ParallaxEntry>();
let rafId: number | null = null;
let listenersAttached = false;

function updateAll() {
  rafId = null;
  const vh = window.innerHeight || 1;
  const vpCenter = vh * 0.5;
  const scrollY = window.scrollY;

  for (const entry of entries) {
    let y = 0;

    if (entry.mode === "hero") {
      const progress = Math.min(Math.max(scrollY / HERO_SCROLL_RANGE, 0), 1);
      y = progress * entry.offset;
    } else {
      const rect = entry.node.getBoundingClientRect();
      // Subtract previously applied transform so measurement never feeds back into itself.
      const restTop = rect.top - entry.lastY;
      const centerY = restTop + rect.height * 0.5;
      const span = vpCenter + rect.height * 0.5;
      const raw = span > 0 ? (vpCenter - centerY) / span : 0;
      const progress = Math.max(-1, Math.min(1, raw));
      y = progress * entry.offset;
    }

    const rounded = Math.round(y * 100) / 100;
    if (rounded !== entry.lastY) {
      entry.lastY = rounded;
      entry.node.style.transform = `translate3d(0, ${rounded}px, 0)`;
    }
  }
}

function scheduleUpdate() {
  if (rafId !== null) return;
  rafId = window.requestAnimationFrame(updateAll);
}

function attachListeners() {
  if (listenersAttached) return;
  listenersAttached = true;
  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener("resize", scheduleUpdate, { passive: true });
}

function detachListenersIfIdle() {
  if (!listenersAttached || entries.size > 0) return;
  listenersAttached = false;
  window.removeEventListener("scroll", scheduleUpdate);
  window.removeEventListener("resize", scheduleUpdate);
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
}

interface ParallaxLayerProps {
  children: React.ReactNode;
  /** Signed max vertical shift in pixels. Negative drifts upward faster than scroll. */
  offset?: number;
  /** "hero" starts at exactly 0px at scrollY=0; "viewport" centers around viewport midpoint. */
  mode?: ParallaxMode;
  className?: string;
}

export function ParallaxLayer({
  children,
  offset = -18,
  mode = "viewport",
  className,
}: ParallaxLayerProps) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (
      typeof window === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const entry: ParallaxEntry = { node, offset, mode, lastY: 0 };
    node.style.willChange = "transform";
    entries.add(entry);
    attachListeners();
    scheduleUpdate();

    return () => {
      entries.delete(entry);
      node.style.transform = "";
      node.style.willChange = "";
      detachListenersIfIdle();
    };
  }, [offset, mode]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
