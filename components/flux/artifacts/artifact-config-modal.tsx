"use client";

import * as React from "react";

import type { ArtifactType } from "@/lib/api";
import { getErrorMessage } from "@/lib/api";
import { useCreateArtifact } from "@/hooks/use-artifacts";
import { useSources } from "@/hooks/use-sources";
import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Input } from "@/components/base/input/input";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";
import { toast } from "@/components/base/toast/toast";
import { ARTIFACT_TYPE_LABELS } from "@/components/flux/artifacts/artifact-meta";

type LengthOption = "brief" | "standard" | "detailed";
type CountOption5_10_15 = 5 | 10 | 15;
type CountOption10_20_30 = 10 | 20 | 30;
type DifficultyOption = "easy" | "medium" | "hard";
type StyleOption = "academic" | "executive" | "casual";

interface SummaryConfig {
  length: LengthOption;
}
interface TakeawaysConfig {
  count: CountOption5_10_15;
}
interface FlashcardsConfig {
  count: CountOption10_20_30;
}
interface QuizConfig {
  count: CountOption5_10_15;
  difficulty: DifficultyOption;
}
type MindmapConfig = Record<string, never>;
interface ReportConfig {
  style: StyleOption;
}

type ArtifactConfig =
  | SummaryConfig
  | TakeawaysConfig
  | FlashcardsConfig
  | QuizConfig
  | MindmapConfig
  | ReportConfig;

function SegmentGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
  formatLabel,
}: {
  label: string;
  options: readonly T[];
  value: T;
  onChange: (v: T) => void;
  formatLabel?: (v: T) => string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-caption-1-medium text-text-secondary">{label}</span>
      <SegmentedControl
        aria-label={label}
        selectedKeys={[String(value)]}
        onSelectionChange={(keys) => {
          const raw = [...(keys as Set<string>)][0];
          const match = options.find((opt) => String(opt) === raw);
          if (match !== undefined) onChange(match);
        }}
        className="w-fit"
      >
        {options.map((opt) => (
          <SegmentedControlItem key={String(opt)} id={String(opt)}>
            {formatLabel ? formatLabel(opt) : String(opt)}
          </SegmentedControlItem>
        ))}
      </SegmentedControl>
    </div>
  );
}

function defaultConfig(type: ArtifactType): ArtifactConfig {
  switch (type) {
    case "SUMMARY":
      return { length: "standard" };
    case "TAKEAWAYS":
      return { count: 10 };
    case "FLASHCARDS":
      return { count: 20 };
    case "QUIZ":
      return { count: 10, difficulty: "medium" };
    case "MINDMAP":
      return {};
    case "REPORT":
      return { style: "academic" };
  }
}

export interface ArtifactConfigModalProps {
  workspaceId: string;
  type: ArtifactType | null;
  onOpenChange: (open: boolean) => void;
  onCreated?: (id: string) => void;
}

export function ArtifactConfigModal({
  workspaceId,
  type,
  onOpenChange,
  onCreated,
}: ArtifactConfigModalProps) {
  const createArtifact = useCreateArtifact(workspaceId);
  const { data: sources } = useSources(workspaceId);

  const readySources = React.useMemo(
    () => (sources ?? []).filter((s) => s.status === "READY"),
    [sources],
  );

  const [config, setConfig] = React.useState<ArtifactConfig>(() =>
    defaultConfig(type ?? "SUMMARY"),
  );
  const [excludedIds, setExcludedIds] = React.useState<ReadonlySet<string>>(
    new Set(),
  );
  const [title, setTitle] = React.useState("");

  React.useEffect(() => {
    if (type) {
      setConfig(defaultConfig(type));
      setExcludedIds(new Set());
      setTitle("");
    }
  }, [type]);

  const selectedSources = readySources.filter((s) => !excludedIds.has(s.id));

  function toggleSource(id: string, checked: boolean) {
    setExcludedIds((cur) => {
      const next = new Set(cur);
      if (checked) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!type) return;
    try {
      const created = await createArtifact.mutateAsync({
        type,
        title: title.trim() || undefined,
        sourceIds: selectedSources.map((s) => s.id),
      });
      toast.success(`${ARTIFACT_TYPE_LABELS[type]} queued`);
      onOpenChange(false);
      if (created?.id && onCreated) {
        onCreated(created.id);
      }
    } catch (err) {
      toast.error("Could not start generation", {
        description: getErrorMessage(err),
      });
    }
  }

  function renderTypeOptions() {
    switch (type) {
      case "SUMMARY":
        return (
          <SegmentGroup
            label="Length"
            options={["brief", "standard", "detailed"] as const}
            value={(config as SummaryConfig).length}
            onChange={(v) => setConfig({ length: v })}
            formatLabel={(v) => v.charAt(0).toUpperCase() + v.slice(1)}
          />
        );
      case "TAKEAWAYS":
        return (
          <SegmentGroup
            label="Number of takeaways"
            options={[5, 10, 15] as const}
            value={(config as TakeawaysConfig).count}
            onChange={(v) => setConfig({ count: v })}
          />
        );
      case "FLASHCARDS":
        return (
          <SegmentGroup
            label="Number of cards"
            options={[10, 20, 30] as const}
            value={(config as FlashcardsConfig).count}
            onChange={(v) => setConfig({ count: v })}
          />
        );
      case "QUIZ":
        return (
          <div className="flex flex-col gap-3">
            <SegmentGroup
              label="Number of questions"
              options={[5, 10, 15] as const}
              value={(config as QuizConfig).count}
              onChange={(v) =>
                setConfig({ ...(config as QuizConfig), count: v })
              }
            />
            <SegmentGroup
              label="Difficulty"
              options={["easy", "medium", "hard"] as const}
              value={(config as QuizConfig).difficulty}
              onChange={(v) =>
                setConfig({ ...(config as QuizConfig), difficulty: v })
              }
              formatLabel={(v) => v.charAt(0).toUpperCase() + v.slice(1)}
            />
          </div>
        );
      case "REPORT":
        return (
          <SegmentGroup
            label="Style"
            options={["academic", "executive", "casual"] as const}
            value={(config as ReportConfig).style}
            onChange={(v) => setConfig({ style: v })}
            formatLabel={(v) => v.charAt(0).toUpperCase() + v.slice(1)}
          />
        );
      default:
        return null;
    }
  }

  const label = type ? ARTIFACT_TYPE_LABELS[type].toLowerCase() : "";

  return (
    <Modal size="md" isOpen={type !== null} onOpenChange={onOpenChange}>
      <form onSubmit={handleSubmit}>
        <ModalHeader
          title={`Generate ${label}`}
          description="Choose options and which ready sources to include."
        />

        <ModalBody>
          {readySources.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border-button-default bg-background-secondary-default px-4 py-8 text-center">
              <p className="text-body-2-semibold text-text-primary">
                No sources ready
              </p>
              <p className="mx-auto mt-1 max-w-xs text-caption-1-regular text-text-secondary">
                Add a source and wait for it to finish processing before
                generating.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {renderTypeOptions()}

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-caption-1-medium text-text-secondary">
                    Sources
                  </span>
                  <span className="text-caption-1-regular text-text-tertiary">
                    {selectedSources.length} of {readySources.length} selected
                  </span>
                </div>
                <div className="max-h-40 overflow-y-auto rounded-2xl border border-border-button-default bg-background-secondary-default p-1.5">
                  {readySources.map((source) => (
                    <div
                      key={source.id}
                      className="rounded-xl px-2 py-1.5 transition-colors hover:bg-background-primary-default"
                    >
                      <Checkbox
                        size="sm"
                        isSelected={!excludedIds.has(source.id)}
                        onChange={(checked) => toggleSource(source.id, checked)}
                      >
                        <span className="truncate text-body-2-regular text-text-primary">
                          {source.title}
                        </span>
                      </Checkbox>
                    </div>
                  ))}
                </div>
              </div>

              <Input
                size="small"
                label="Title"
                hint="Optional — leave blank for an automatic title."
                placeholder="Custom artifact title"
                value={title}
                onChange={setTitle}
                maxLength={200}
              />
            </div>
          )}
        </ModalBody>

        {readySources.length > 0 ? (
          <ModalFooter>
            <Button
              type="button"
              variant="ghost"
              size="small"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              size="small"
              loading={createArtifact.isPending}
              isDisabled={selectedSources.length === 0}
            >
              {createArtifact.isPending ? "Starting…" : "Generate"}
            </Button>
          </ModalFooter>
        ) : (
          <ModalFooter>
            <Button
              type="button"
              variant="secondary"
              size="small"
              onClick={() => onOpenChange(false)}
            >
              Close
            </Button>
          </ModalFooter>
        )}
      </form>
    </Modal>
  );
}
