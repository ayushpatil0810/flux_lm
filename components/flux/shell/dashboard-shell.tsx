"use client";

import * as React from "react";
import { BrainIcon, Cancel01Icon, Search01Icon } from "@/components/foundations/icons";

import { Button } from "@/components/base/buttons/button";
import { Kbd } from "@/components/base/kbd/kbd";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import {
  ScrollFade,
  useScrollFade,
} from "@/components/foundations/scroll-fade/scroll-fade";
import { MemoriesDrawer } from "@/components/flux/memories/memories-drawer";
import {
  DashboardSearchProvider,
  useDashboardSearch,
} from "@/components/flux/shell/dashboard-search-context";
import { FluxSplitTopbar } from "@/components/flux/shell/flux-split-topbar";

function DashboardShellInner({ children }: { children: React.ReactNode }) {
  const { searchQuery, setSearchQuery, searchInputRef } = useDashboardSearch();
  const [memoriesOpen, setMemoriesOpen] = React.useState(false);
  const [shortcutLabel, setShortcutLabel] = React.useState("⌘K");
  const mainFade = useScrollFade();

  React.useEffect(() => {
    if (!/(Mac|iPhone|iPod|iPad)/i.test(navigator.userAgent)) {
      setShortcutLabel("Ctrl+K");
    }
  }, []);

  React.useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (
        e.key === "Escape" &&
        document.activeElement === searchInputRef.current
      ) {
        setSearchQuery("");
        searchInputRef.current?.blur();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [searchInputRef, setSearchQuery]);

  const searchPill = (
    <div className="group relative flex h-10 w-full max-w-[210px] items-center rounded-full border border-border-button-default bg-background-primary-default/85 px-3 shadow-xs backdrop-blur-md transition-colors focus-within:border-border-focus-ring focus-within:ring-2 focus-within:ring-border-focus-ring/25 xs:max-w-[260px] sm:h-11 sm:max-w-sm md:max-w-md">
      <Search01Icon
        className="size-4 shrink-0 text-foreground-icon-tertiary transition-colors group-focus-within:text-accent-600"
        aria-hidden
      />
      <label className="sr-only" htmlFor="dashboard-workspace-search">
        Search workspaces
      </label>
      <input
        id="dashboard-workspace-search"
        ref={searchInputRef}
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="Search workspaces..."
        className="h-full min-w-0 flex-1 bg-transparent ps-2.5 pe-7 text-body-2-regular text-text-primary outline-none placeholder:text-text-tertiary sm:text-body-regular"
      />
      {searchQuery ? (
        <button
          type="button"
          onClick={() => {
            setSearchQuery("");
            searchInputRef.current?.focus();
          }}
          aria-label="Clear search"
          className="absolute end-2.5 flex size-5 cursor-pointer items-center justify-center rounded-full text-foreground-icon-tertiary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary"
        >
          <Cancel01Icon className="size-3.5" aria-hidden />
        </button>
      ) : (
        <Kbd className="pointer-events-none absolute end-2.5 hidden sm:inline-flex">
          {shortcutLabel}
        </Kbd>
      )}
    </div>
  );

  const memoriesAction = (
    <TooltipTrigger delay={300}>
      <Button
        variant="ghost"
        size="small"
        iconOnly
        leadingIcon={BrainIcon}
        aria-label="Memories"
        onClick={() => setMemoriesOpen(true)}
        className="rounded-full"
      />
      <Tooltip placement="bottom">Memories</Tooltip>
    </TooltipTrigger>
  );

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background-full">
      <FluxSplitTopbar
        homeHref="/dashboard"
        homeAriaLabel="Flux dashboard"
        centerSlot={searchPill}
        rightActions={memoriesAction}
        onMemoriesOpen={() => setMemoriesOpen(true)}
      />

      <div className="relative min-h-0 flex-1">
        <main
          id="main-content"
          onScroll={mainFade.onScroll}
          className="h-full overflow-y-auto"
        >
          {children}
        </main>
        <ScrollFade
          progress={mainFade.progress}
          surfaceClassName="from-background-full"
        />
      </div>

      <MemoriesDrawer isOpen={memoriesOpen} onOpenChange={setMemoriesOpen} />
    </div>
  );
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <DashboardSearchProvider>
      <DashboardShellInner>{children}</DashboardShellInner>
    </DashboardSearchProvider>
  );
}
