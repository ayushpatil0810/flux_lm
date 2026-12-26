"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Tick02Icon, Folder01Icon, GridViewIcon } from "@/components/foundations/icons";

import type { Workspace } from "@/lib/api";
import { useWorkspaces } from "@/hooks/use-workspaces";
import {
  Dropdown,
  DropdownDivider,
  DropdownGroup,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { ChevronUpDownSmall } from "@/components/foundations/icons/chevrons";
import { cx } from "@/utils/cx";

export interface WorkspaceSwitcherProps {
  workspace: Workspace;
  className?: string;
}

export function WorkspaceSwitcher({
  workspace,
  className,
}: WorkspaceSwitcherProps) {
  const router = useRouter();
  const { data: workspaces } = useWorkspaces();
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <Dropdown isOpen={isOpen} onOpenChange={setIsOpen}>
      <DropdownTrigger
        aria-label={`Current workspace: ${workspace.title}. Switch workspace`}
        className={cx(
          "flex size-7 items-center justify-center rounded-lg text-foreground-icon-tertiary transition-colors hover:bg-background-secondary-hover hover:text-foreground-icon-primary",
          className,
        )}
      >
        <ChevronUpDownSmall className="size-4" aria-hidden />
      </DropdownTrigger>

      <DropdownPopover
        aria-label="Switch workspace"
        placement="bottom start"
        variant="compact"
        className="w-60"
      >
        <DropdownGroup label="Workspaces">
          {workspaces?.map((entry) => {
            const selected = entry.id === workspace.id;
            return (
              <DropdownItem
                key={entry.id}
                selected={selected}
                onSelect={() => {
                  setIsOpen(false);
                  router.push(`/workspace/${entry.id}`);
                }}
              >
                <Folder01Icon
                  className="size-4 shrink-0 text-foreground-icon-secondary"
                  aria-hidden
                />
                <span className="min-w-0 flex-1 truncate">{entry.title}</span>
                {selected ? (
                  <Tick02Icon
                    className="size-4 shrink-0 text-accent-600"
                    aria-hidden
                  />
                ) : null}
              </DropdownItem>
            );
          })}
        </DropdownGroup>

        <DropdownDivider />

        <DropdownItem
          onSelect={() => {
            setIsOpen(false);
            router.push("/dashboard");
          }}
        >
          <GridViewIcon
            className="size-4 shrink-0 text-foreground-icon-secondary"
            aria-hidden
          />
          <span>All workspaces</span>
        </DropdownItem>
      </DropdownPopover>
    </Dropdown>
  );
}
