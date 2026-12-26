"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  BrainIcon,
  GridViewIcon,
  Logout01Icon,
  Settings02Icon,
} from "@/components/foundations/icons";

import { authClient } from "@/lib/auth-client";
import { getDiceBearAvatarUrl, getInitials } from "@/lib/utils";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { Avatar } from "@/components/base/avatar/avatar";
import {
  Dropdown,
  DropdownDivider,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { Skeleton } from "@/components/base/skeleton/skeleton";
import { toast } from "@/components/base/toast/toast";
import { ChevronUpDownSmall } from "@/components/foundations/icons/chevrons";
import { cx } from "@/utils/cx";

interface FluxUserMenuProps {
  variant?: "sidebar" | "compact";
  collapsed?: boolean;
  onMemoriesOpen?: () => void;
  onSettingsOpen?: () => void;
  showWorkspaceActions?: boolean;
  className?: string;
}

export function FluxUserMenu({
  variant = "sidebar",
  collapsed = false,
  onMemoriesOpen,
  onSettingsOpen,
  showWorkspaceActions = false,
  className,
}: FluxUserMenuProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [isOpen, setIsOpen] = React.useState(false);
  const [isSigningOut, setIsSigningOut] = React.useState(false);

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await authClient.signOut();
      setIsOpen(false);
      router.push("/login");
      router.refresh();
    } catch {
      setIsSigningOut(false);
      toast.error("Could not sign out", {
        description: "Check your connection and try again.",
      });
    }
  }

  if (isPending) {
    return (
      <Skeleton
        shape="circle"
        className={variant === "sidebar" ? "size-8 shrink-0" : "size-8 shrink-0"}
      />
    );
  }

  const user = session?.user;
  if (!user) return null;

  const initials = getInitials(user.name, user.email);
  const diceBearUrl = getDiceBearAvatarUrl(
    user.id || user.email || user.name || "flux",
  );
  const avatarSrc = user.image?.trim() || diceBearUrl;

  return (
    <Dropdown isOpen={isOpen} onOpenChange={setIsOpen}>
      <DropdownTrigger
        aria-label="Account menu"
        className={cx(
          "flex min-w-0 items-center rounded-2lg transition-colors duration-150",
          variant === "sidebar"
            ? collapsed
              ? "size-9 justify-center hover:bg-background-secondary-hover"
              : "w-full justify-between gap-2 p-2 hover:bg-background-secondary-hover"
            : "size-9 justify-center rounded-full hover:bg-background-secondary-hover",
          className,
        )}
      >
        <span className="flex min-w-0 items-center gap-2.5">
          <Avatar
            size="md"
            color="blue"
            src={avatarSrc}
            fallbackSrc={diceBearUrl}
            alt={user.name ?? "Account"}
            initials={initials}
          />
          {variant === "sidebar" && !collapsed ? (
            <span className="flex min-w-0 flex-col text-start">
              <span className="truncate text-body-medium text-text-primary">
                {user.name || "Account"}
              </span>
              <span className="truncate text-caption-1-regular text-text-tertiary">
                {user.email}
              </span>
            </span>
          ) : null}
        </span>
        {variant === "sidebar" && !collapsed ? (
          <ChevronUpDownSmall
            className="size-4 shrink-0 text-foreground-icon-tertiary"
            aria-hidden
          />
        ) : null}
      </DropdownTrigger>

      <DropdownPopover
        aria-label="Account menu"
        placement={variant === "sidebar" ? "top start" : "bottom end"}
        variant="compact"
        className="w-60"
      >
        <div className="flex items-center gap-2.5 px-2 py-2">
          <Avatar
            size="md"
            color="blue"
            src={avatarSrc}
            fallbackSrc={diceBearUrl}
            alt={user.name ?? "Account"}
            initials={initials}
          />
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-body-medium text-text-primary">
              {user.name || "Account"}
            </span>
            <span className="truncate text-caption-1-regular text-text-tertiary">
              {user.email}
            </span>
          </div>
        </div>

        <DropdownDivider />

        {showWorkspaceActions ? (
          <div className="sm:hidden">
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
            {onSettingsOpen ? (
              <DropdownItem
                onSelect={() => {
                  setIsOpen(false);
                  onSettingsOpen();
                }}
              >
                <Settings02Icon
                  className="size-4 shrink-0 text-foreground-icon-secondary"
                  aria-hidden
                />
                <span>Workspace settings</span>
              </DropdownItem>
            ) : null}
          </div>
        ) : null}

        {onMemoriesOpen ? (
          <DropdownItem
            onSelect={() => {
              setIsOpen(false);
              onMemoriesOpen();
            }}
          >
            <BrainIcon
              className="size-4 shrink-0 text-foreground-icon-secondary"
              aria-hidden
            />
            <span>Memories</span>
          </DropdownItem>
        ) : null}

        {showWorkspaceActions ? (
          <div className="flex items-center justify-between gap-2 px-2 py-1.5 sm:hidden">
            <span className="text-body-2-medium text-text-secondary">
              Theme
            </span>
            <ThemeToggle appearance="segmented" size="small" />
          </div>
        ) : null}

        {onMemoriesOpen || showWorkspaceActions ? <DropdownDivider /> : null}

        <DropdownItem
          onSelect={() => {
            if (!isSigningOut) void handleSignOut();
          }}
          className="text-text-error-primary"
        >
          <Logout01Icon className="size-4 shrink-0" aria-hidden />
          <span>{isSigningOut ? "Signing out…" : "Sign out"}</span>
        </DropdownItem>
      </DropdownPopover>
    </Dropdown>
  );
}
