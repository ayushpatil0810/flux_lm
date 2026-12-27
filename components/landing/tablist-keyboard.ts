import type * as React from "react";

export function handleTablistKeyDown(event: React.KeyboardEvent<HTMLElement>) {
  const tabs = Array.from(
    event.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'),
  );
  if (tabs.length === 0) return;

  const activeIndex = tabs.indexOf(document.activeElement as HTMLElement);
  if (activeIndex === -1) return;

  const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
  let nextIndex = activeIndex;

  switch (event.key) {
    case "ArrowRight":
      nextIndex = isRtl
        ? (activeIndex - 1 + tabs.length) % tabs.length
        : (activeIndex + 1) % tabs.length;
      break;
    case "ArrowLeft":
      nextIndex = isRtl
        ? (activeIndex + 1) % tabs.length
        : (activeIndex - 1 + tabs.length) % tabs.length;
      break;
    case "ArrowDown":
      nextIndex = (activeIndex + 1) % tabs.length;
      break;
    case "ArrowUp":
      nextIndex = (activeIndex - 1 + tabs.length) % tabs.length;
      break;
    case "Home":
      nextIndex = 0;
      break;
    case "End":
      nextIndex = tabs.length - 1;
      break;
    default:
      return;
  }

  event.preventDefault();
  tabs[nextIndex]?.focus();
  tabs[nextIndex]?.click();
}
