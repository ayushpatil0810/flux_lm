"use client";

import { useState } from "react";
import { Add01Icon } from "@/components/foundations/icons";
import { buttonStyles } from "@/components/base/buttons/button";
import {
  Dropdown,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { ChevronDownSmall } from "@/components/foundations/icons/chevrons";
import type { ArtifactType } from "@/lib/api";
import { cx } from "@/utils/cx";
import {
  ARTIFACT_TYPE_LABELS,
  ARTIFACT_TYPE_ORDER,
  ArtifactTypeIcon,
} from "./artifact-meta";

export function AddArtifactMenu({
  iconOnly,
  onSelect,
}: {
  iconOnly?: boolean;
  onSelect: (type: ArtifactType) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Dropdown isOpen={open} onOpenChange={setOpen}>
      <DropdownTrigger
        aria-label="Add artifact"
        className={cx(
          buttonStyles.base,
          buttonStyles.size.small,
          buttonStyles.variant.primary,
          iconOnly && buttonStyles.iconOnlySize.small,
        )}
      >
        <Add01Icon className={buttonStyles.icon.small} aria-hidden />
        {!iconOnly && (
          <>
            <span className={buttonStyles.label.small}>Add artifact</span>
            <ChevronDownSmall className="size-4" aria-hidden />
          </>
        )}
      </DropdownTrigger>
      <DropdownPopover
        aria-label="Create artifact"
        placement={iconOnly ? "left top" : "bottom start"}
        variant="compact"
        className="w-44"
      >
        {ARTIFACT_TYPE_ORDER.map((type) => (
          <DropdownItem
            key={type}
            onSelect={() => {
              setOpen(false);
              onSelect(type);
            }}
          >
            <ArtifactTypeIcon type={type} className="size-4" />
            {ARTIFACT_TYPE_LABELS[type]}
          </DropdownItem>
        ))}
      </DropdownPopover>
    </Dropdown>
  );
}
