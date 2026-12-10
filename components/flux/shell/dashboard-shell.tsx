"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  RiAddLine,
  RiBrainLine,
  RiContrast2Line,
  RiFolder3Fill,
  RiFolderLine,
  RiMenuLine,
  RiSearchLine,
  RiSideBarFill,
  RiSideBarLine,
} from "@remixicon/react";

import { useWorkspaces } from "@/hooks/use-workspaces";
import { Counter } from "@/components/base/badges/counter";
import { Button } from "@/components/base/buttons/button";
import {
  CommandPalette,
  CommandPaletteItem,
  CommandPaletteSection,
} from "@/components/base/command-palette/command-palette";
import { Drawer, DrawerBody, DrawerHeader } from "@/components/base/drawer/drawer";
import { Kbd } from "@/components/base/kbd/kbd";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import {
  ThemeToggle,
  applyThemeWithTransition,
  useThemeMode,
} from "@/components/application/theme/theme-toggle";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";
import { ScrollFade, useScrollFade } from "@/components/foundations/scroll-fade/scroll-fade";
import { MemoriesDrawer } from "@/components/flux/memories/memories-drawer";
import { FluxUserMenu } from "@/components/flux/shell/flux-user-menu";
import { CreateWorkspaceModal } from "@/components/flux/workspaces/create-workspace-modal";
import { cx } from "@/utils/cx";

const SIDEBAR_STORAGE_KEY = "flux:dashboard-sidebar-collapsed";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: workspaces } = useWorkspaces();
  const theme = useThemeMode();

  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [paletteOpen, setPaletteOpen] = React.useState(false);
  const [createOpen, setCreateOpen] = React.useState(false);
  const [memoriesOpen, setMemoriesOpen] = React.useState(false);
  const [shortcutLabel, setShortcutLabel] = React.useState("⌘K");

  const mainScrollFade = useScrollFade();
  const sidebarScrollFade = useScrollFade();

  React.useEffect(() => {
    try {
      if (window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1") {
        setCollapsed(true);
      }
    } catch {
      // ignore storage errors
    }
    if (!/(Mac|iPhone|iPod|iPad)/i.test(navigator.userAgent)) {
      setShortcutLabel("Ctrl+K");
    }
  }, []);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // ignore
      }
      return next;
    });
  }

  function renderSidebarBody(isMobileDrawer: boolean) {
    const isRail = !isMobileDrawer && collapsed;
    const isDashboard = pathname === "/dashboard";

    return (
      <div className="flex h-full min-h-0 flex-col gap-3">
        {/* Top Brand + Collapse Row */}
        <div
          className={cx(
            "flex shrink-0 items-center",
            isRail ? "flex-col gap-2 pt-1" : "justify-between px-2 pt-1",
          )}
        >
          <Link
            href="/dashboard"
            onClick={() => isMobileDrawer && setMobileNavOpen(false)}
            className={cx(
              "flex min-w-0 items-center gap-2 rounded-2lg p-1 text-text-primary outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
              isRail && "justify-center",
            )}
          >
            <FluxLogo className="size-6 shrink-0" />
            {!isRail ? (
              <span className="truncate text-headline-semibold text-text-primary">
                Flux
              </span>
            ) : null}
          </Link>

          {!isMobileDrawer ? (
            <TooltipTrigger delay={300}>
              <Button
                variant="ghost"
                size="small"
                iconOnly
                leadingIcon={isRail ? RiSideBarLine : RiSideBarFill}
                aria-label={isRail ? "Expand sidebar" : "Collapse sidebar"}
                onClick={toggleCollapsed}
                className="text-foreground-icon-secondary"
              />
              <Tooltip placement="right">
                {isRail ? "Expand sidebar" : "Collapse sidebar"}
              </Tooltip>
            </TooltipTrigger>
          ) : null}
        </div>

        {/* Quick Search Trigger */}
        <div className={cx("shrink-0", !isRail && "px-1")}>
          {isRail ? (
            <TooltipTrigger delay={300}>
              <Button
                variant="secondary"
                size="medium"
                iconOnly
                leadingIcon={RiSearchLine}
                aria-label="Quick search"
                onClick={() => setPaletteOpen(true)}
                className="mx-auto flex"
              />
              <Tooltip placement="right">
                Quick search ({shortcutLabel})
              </Tooltip>
            </TooltipTrigger>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (isMobileDrawer) setMobileNavOpen(false);
                setPaletteOpen(true);
              }}
              className="flex h-9 w-full cursor-pointer items-center justify-between gap-2 rounded-2lg border border-border-button-default bg-background-primary-default px-2.5 text-body-2-regular text-text-tertiary shadow-2xs transition-colors hover:border-border-button-hover hover:bg-background-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
            >
              <span className="flex items-center gap-2">
                <RiSearchLine
                  className="size-4 shrink-0 text-foreground-icon-tertiary"
                  aria-hidden
                />
                <span>Quick search</span>
              </span>
              <Kbd>{shortcutLabel}</Kbd>
            </button>
          )}
        </div>

        {/* Primary Nav */}
        <nav
          aria-label="Primary navigation"
          className={cx("flex shrink-0 flex-col gap-1", !isRail && "px-1")}
        >
          <Link
            href="/dashboard"
            onClick={() => isMobileDrawer && setMobileNavOpen(false)}
            aria-current={isDashboard ? "page" : undefined}
            title={isRail ? "Workspaces" : undefined}
            className={cx(
              "flex items-center rounded-2lg p-2 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
              isRail ? "mx-auto size-9 justify-center" : "w-full justify-between",
              isDashboard
                ? "bg-linear-to-b from-accent-500 to-accent-600 text-text-white shadow-nav-selected"
                : "text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary",
            )}
          >
            <span className="flex min-w-0 items-center gap-2.5">
              {isDashboard ? (
                <RiFolder3Fill className="size-5 shrink-0" aria-hidden />
              ) : (
                <RiFolderLine
                  className="size-5 shrink-0 text-foreground-icon-secondary"
                  aria-hidden
                />
              )}
              {!isRail ? (
                <span className="truncate text-body-medium">Workspaces</span>
              ) : null}
            </span>
            {!isRail && workspaces && workspaces.length > 0 ? (
              <Counter
                color={isDashboard ? "neutral" : "neutral"}
                className={cx(
                  isDashboard &&
                    "bg-white/20 text-text-white border-transparent",
                )}
              >
                {workspaces.length}
              </Counter>
            ) : null}
          </Link>

          <button
            type="button"
            onClick={() => {
              if (isMobileDrawer) setMobileNavOpen(false);
              setMemoriesOpen(true);
            }}
            title={isRail ? "Memories" : undefined}
            className={cx(
              "flex cursor-pointer items-center rounded-2lg p-2 text-text-secondary transition-colors duration-150 hover:bg-background-secondary-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
              isRail ? "mx-auto size-9 justify-center" : "w-full gap-2.5",
            )}
          >
            <RiBrainLine
              className="size-5 shrink-0 text-foreground-icon-secondary"
              aria-hidden
            />
            {!isRail ? (
              <span className="truncate text-body-medium">Memories</span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={() => {
              if (isMobileDrawer) setMobileNavOpen(false);
              setCreateOpen(true);
            }}
            title={isRail ? "New workspace" : undefined}
            className={cx(
              "flex cursor-pointer items-center rounded-2lg p-2 text-text-secondary transition-colors duration-150 hover:bg-background-secondary-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
              isRail ? "mx-auto size-9 justify-center" : "w-full gap-2.5",
            )}
          >
            <RiAddLine
              className="size-5 shrink-0 text-foreground-icon-secondary"
              aria-hidden
            />
            {!isRail ? (
              <span className="truncate text-body-medium">New workspace</span>
            ) : null}
          </button>
        </nav>

        {/* Recent Workspaces */}
        {!isRail && workspaces && workspaces.length > 0 ? (
          <div className="flex min-h-0 flex-1 flex-col gap-1.5 px-1 pt-1">
            <span className="px-2 text-caption-1-semibold text-text-tertiary">
              Recent
            </span>
            <div className="relative min-h-0 flex-1">
              <div
                onScroll={sidebarScrollFade.onScroll}
                className="flex h-full flex-col gap-0.5 overflow-y-auto pe-0.5"
              >
                {workspaces.slice(0, 12).map((ws) => (
                  <Link
                    key={ws.id}
                    href={`/workspace/${ws.id}`}
                    onClick={() => isMobileDrawer && setMobileNavOpen(false)}
                    className="flex items-center gap-2 rounded-2lg px-2 py-1.5 text-body-2-medium text-text-secondary transition-colors hover:bg-background-secondary-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                  >
                    <RiFolderLine
                      className="size-4 shrink-0 text-foreground-icon-tertiary"
                      aria-hidden
                    />
                    <span className="truncate">{ws.title}</span>
                  </Link>
                ))}
              </div>
              <ScrollFade
                progress={sidebarScrollFade.progress}
                surfaceClassName="from-background-secondary-default"
              />
            </div>
          </div>
        ) : (
          <div className="flex-1" />
        )}

        {/* Footer: Theme + User */}
        <div
          className={cx(
            "flex shrink-0 flex-col gap-1 border-t border-separator-border pt-2",
            isRail ? "items-center" : "px-1",
          )}
        >
          <ThemeToggle collapsed={isRail} appearance="sidebar" />
          <FluxUserMenu
            variant="sidebar"
            collapsed={isRail}
            onMemoriesOpen={() => {
              if (isMobileDrawer) setMobileNavOpen(false);
              setMemoriesOpen(true);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background-full md:flex-row md:gap-3 md:p-3">
      {/* Mobile Header */}
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-separator-border bg-background-full px-4 md:hidden">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="small"
            iconOnly
            leadingIcon={RiMenuLine}
            aria-label="Open navigation"
            onClick={() => setMobileNavOpen(true)}
          />
          <Link href="/dashboard" className="flex items-center gap-2">
            <FluxLogo className="size-6" />
            <span className="text-headline-semibold text-text-primary">Flux</span>
          </Link>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="small"
            iconOnly
            leadingIcon={RiSearchLine}
            aria-label="Quick search"
            onClick={() => setPaletteOpen(true)}
          />
          <ThemeToggle appearance="segmented" size="small" />
          <FluxUserMenu
            variant="compact"
            onMemoriesOpen={() => setMemoriesOpen(true)}
          />
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <Drawer
        isOpen={mobileNavOpen}
        onOpenChange={setMobileNavOpen}
        placement="start"
        size="sm"
        className="bg-background-secondary-default"
      >
        {() => (
          <>
            <DrawerHeader title="Navigation" className="sr-only" />
            <DrawerBody className="flex flex-col px-3 py-3">
              {renderSidebarBody(true)}
            </DrawerBody>
          </>
        )}
      </Drawer>

      {/* Desktop Floating Sidebar */}
      <aside
        aria-label="Workspace sidebar"
        className={cx(
          "hidden shrink-0 flex-col rounded-3xl border border-border-button-default bg-background-secondary-default p-2 shadow-sidebar transition-[width] duration-300 ease-in-out md:flex",
          collapsed ? "w-[60px]" : "w-[260px]",
        )}
      >
        {renderSidebarBody(false)}
      </aside>

      {/* Main Content Region with ScrollFade */}
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col">
        <main
          id="main-content"
          onScroll={mainScrollFade.onScroll}
          className="min-h-0 flex-1 overflow-y-auto"
        >
          {children}
        </main>
        <ScrollFade
          progress={mainScrollFade.progress}
          surfaceClassName="from-background-full"
        />
      </div>

      {/* Command Palette (⌘K / Ctrl+K) */}
      <CommandPalette
        isOpen={paletteOpen}
        onOpenChange={setPaletteOpen}
        placeholder="Search workspaces or run a command…"
        onAction={(key) => {
          const id = String(key);
          if (id === "action:new-workspace") {
            setCreateOpen(true);
          } else if (id === "action:memories") {
            setMemoriesOpen(true);
          } else if (id === "action:toggle-theme") {
            void applyThemeWithTransition(theme === "dark" ? "light" : "dark");
          } else if (id.startsWith("ws:")) {
            router.push(`/workspace/${id.slice(3)}`);
          }
        }}
      >
        <CommandPaletteSection title="Actions">
          <CommandPaletteItem id="action:new-workspace" icon={RiAddLine}>
            New workspace
          </CommandPaletteItem>
          <CommandPaletteItem id="action:memories" icon={RiBrainLine}>
            Open memories
          </CommandPaletteItem>
          <CommandPaletteItem id="action:toggle-theme" icon={RiContrast2Line}>
            Switch to {theme === "dark" ? "light" : "dark"} mode
          </CommandPaletteItem>
        </CommandPaletteSection>

        {workspaces && workspaces.length > 0 ? (
          <CommandPaletteSection title="Workspaces">
            {workspaces.map((ws) => (
              <CommandPaletteItem
                key={ws.id}
                id={`ws:${ws.id}`}
                icon={RiFolderLine}
                description={ws.description || undefined}
              >
                {ws.title}
              </CommandPaletteItem>
            ))}
          </CommandPaletteSection>
        ) : null}
      </CommandPalette>

      <CreateWorkspaceModal isOpen={createOpen} onOpenChange={setCreateOpen} />
      <MemoriesDrawer isOpen={memoriesOpen} onOpenChange={setMemoriesOpen} />
    </div>
  );
}
