"use client";

import { useLayoutEffect, useRef } from "react";

/** Move only on a view change, never on first paint or when data refreshes. */
export function usePanelMotion(active: boolean, offset = 8) {
  const ref = useRef<HTMLDivElement>(null);
  const previous = useRef(active);

  useLayoutEffect(() => {
    if (previous.current === active) return;
    previous.current = active;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animation = ref.current?.animate(
      [
        { opacity: 0.25, transform: "translateX(" + (active ? offset : -offset) + "px)" },
        { opacity: 1, transform: "translateX(0)" },
      ],
      { duration: 150, easing: "ease-out" },
    );
    return () => animation?.cancel();
  }, [active, offset]);

  return ref;
}
