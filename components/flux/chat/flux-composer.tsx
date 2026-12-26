"use client";

import * as React from "react";
import {
  RiAddLine,
  RiArrowUpLine,
  RiBookOpenLine,
  RiCheckLine,
  RiGlobalLine,
  RiSparklingLine,
  RiStopFill,
} from "@remixicon/react";

import { Button } from "@/components/base/buttons/button";
import { Checkbox } from "@/components/base/checkbox/checkbox";
import { Popover, PopoverTrigger } from "@/components/base/popover/popover";
import {
  ScrollFade,
  useScrollFade,
} from "@/components/foundations/scroll-fade/scroll-fade";
import type { ChatModel, Source } from "@/lib/api";
import { CHAT_MODELS } from "@/lib/constants";
import {
  Dropdown,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { ComposerLoader } from "@/components/application/composer-loader/composer-loader";
import { ChevronDownSmall } from "@/components/foundations/icons/chevrons";
import { cx } from "@/utils/cx";

const MODEL_LABELS: Record<ChatModel, string> = {
  "gpt-5.4-mini": "GPT-5.4 mini",
  "gpt-5.4-nano": "GPT-5.4 nano",
};

export interface FluxComposerProps {
  isStreaming: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  onOpenImportSource: () => void;
  model: ChatModel;
  onModelChange: (model: ChatModel) => void;
  webSearch: boolean;
  onWebSearchChange: (enabled: boolean) => void;
  sources: Source[];
  sourceIds?: string[];
  onSelectSources: (ids?: string[]) => void;
  className?: string;
}

export function FluxComposer({
  isStreaming,
  onSend,
  onStop,
  onOpenImportSource,
  model,
  onModelChange,
  webSearch,
  onWebSearchChange,
  sources,
  sourceIds,
  onSelectSources,
  className,
}: FluxComposerProps) {
  const fade = useScrollFade();
  const [value, setValue] = React.useState("");
  const [multiline, setMultiline] = React.useState(false);
  const [modelOpen, setModelOpen] = React.useState(false);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  const wasStreamingRef = React.useRef(false);

  React.useEffect(() => {
    if (wasStreamingRef.current && !isStreaming) {
      textareaRef.current?.focus();
    }
    wasStreamingRef.current = isStreaming;
  }, [isStreaming]);

  React.useLayoutEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const nextHeight = Math.min(el.scrollHeight, 120);
    el.style.height = `${Math.max(20, nextHeight)}px`;
    setMultiline(nextHeight > 28 || value.includes("\n"));
  }, [value]);

  const canSend = value.trim().length > 0 && !isStreaming;

  function submit() {
    const trimmed = value.trim();
    if (!trimmed || isStreaming) return;
    onSend(trimmed);
    setValue("");
  }

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    submit();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <div className={cx("flex w-full flex-col gap-2.5", className)}>
      <ComposerLoader active={isStreaming} radius={multiline ? 26 : undefined}>
        <form
          onSubmit={handleSubmit}
          className={cx(
            "flex min-h-[52px] w-full gap-2.5 p-2 transition-[border-radius] duration-150",
            multiline
              ? "items-end rounded-[26px]"
              : "items-center rounded-full",
            isStreaming
              ? "bg-transparent"
              : "bg-background-primary-default shadow-xs",
          )}
        >
          <button
            type="button"
            onClick={onOpenImportSource}
            aria-label="Add source"
            title="Add source"
            className="bg-ai-chat-composer-add-background text-foreground-icon-primary ease hover:bg-ai-chat-composer-add-hover-background focus-visible:ring-border-focus-ring flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none"
          >
            <RiAddLine className="size-5" aria-hidden />
          </button>

          <label className="sr-only" htmlFor="flux-composer-input">
            Message
          </label>
          <textarea
            id="flux-composer-input"
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              sources.length === 0
                ? "Add a source or ask anything"
                : "Ask about your sources"
            }
            className="text-body-regular text-text-primary caret-text-primary placeholder:text-text-tertiary hide-scrollbar max-h-[120px] min-h-5 min-w-0 flex-1 resize-none bg-transparent py-1.5 leading-5 outline-none"
          />

          <div className="flex shrink-0 items-center ps-1">
            {isStreaming ? (
              <button
                type="button"
                onClick={onStop}
                aria-label="Stop generating"
                className="bg-background-secondary-default text-foreground-icon-secondary hover:bg-background-secondary-hover focus-visible:ring-border-focus-ring flex size-9 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none"
              >
                <RiStopFill className="size-5" aria-hidden />
              </button>
            ) : (
              <button
                type="submit"
                aria-label="Send message"
                disabled={!canSend}
                className="bg-button-primary focus-visible:ring-border-focus-ring flex size-9 cursor-pointer items-center justify-center rounded-full text-white transition-opacity focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RiArrowUpLine className="size-5" aria-hidden />
              </button>
            )}
          </div>
        </form>
      </ComposerLoader>

      <div className="@container flex h-[26px] w-full items-center justify-between px-1">
        <div className="flex min-w-0 items-center gap-3">
          <Dropdown isOpen={modelOpen} onOpenChange={setModelOpen}>
            <DropdownTrigger
              aria-label={`Model: ${MODEL_LABELS[model]}`}
              className="text-body-2-medium text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary focus-visible:ring-border-focus-ring flex h-6 cursor-pointer items-center gap-1 rounded-md px-1 transition-colors focus-visible:ring-2 focus-visible:outline-none"
            >
              <RiSparklingLine
                className="text-foreground-icon-secondary size-3.5 shrink-0"
                aria-hidden
              />
              <span className="hidden truncate @2xs:inline">{MODEL_LABELS[model]}</span>
              <ChevronDownSmall
                className="text-foreground-icon-tertiary size-3.5 shrink-0"
                aria-hidden
              />
            </DropdownTrigger>

            <DropdownPopover
              aria-label="Select chat model"
              placement="top start"
              variant="compact"
              className="w-48"
            >
              {CHAT_MODELS.map((entry) => {
                const selected = entry === model;
                return (
                  <DropdownItem
                    key={entry}
                    selected={selected}
                    onSelect={() => {
                      onModelChange(entry);
                      setModelOpen(false);
                    }}
                  >
                    <RiSparklingLine
                      className="text-foreground-icon-secondary size-4 shrink-0"
                      aria-hidden
                    />
                    <span className="min-w-0 flex-1 truncate">
                      {MODEL_LABELS[entry]}
                    </span>
                    {selected ? (
                      <RiCheckLine
                        className="text-accent-600 size-4 shrink-0"
                        aria-hidden
                      />
                    ) : null}
                  </DropdownItem>
                );
              })}
            </DropdownPopover>
          </Dropdown>

          {!sourceIds && (
            <button
              type="button"
              aria-label="Web search"
              onClick={() => onWebSearchChange(!webSearch)}
              aria-pressed={webSearch}
              className={cx(
                "text-body-2-medium focus-visible:ring-border-focus-ring flex h-6 cursor-pointer items-center gap-1 rounded-md px-1.5 transition-colors focus-visible:ring-2 focus-visible:outline-none",
                webSearch
                  ? "text-accent-600"
                  : "text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary",
              )}
            >
              <RiGlobalLine
                className={cx(
                  "size-3.5 shrink-0",
                  webSearch
                    ? "text-accent-600"
                    : "text-foreground-icon-secondary",
                )}
                aria-hidden
              />
              <span className="hidden @sm:inline">Web search</span>
            </button>
          )}
        </div>

        {(sources.length > 0 || sourceIds) && (
          <PopoverTrigger onOpenChange={() => fade.reset()}>
            <Button
              variant="ghost"
              size="xs"
              leadingIcon={RiBookOpenLine}
              trailingIcon={ChevronDownSmall}
              aria-label="Choose chat sources"
              className={cx(
                "shrink-0 gap-1 rounded-md text-body-2-medium",
                sourceIds ? "text-accent-600" : "text-text-secondary",
              )}
            >
              {sourceIds ? sourceIds.length + " selected" : "All sources"}
            </Button>
            <Popover
              placement="top end"
              aria-label="Chat sources"
              className="flux-workspace w-72 max-w-[90vw]"
            >
              <div className="flex items-center justify-between gap-2 pb-1">
                <span className="text-body-medium text-text-primary">
                  Focus on sources
                </span>
                <Button
                  size="xs"
                  variant="ghost"
                  onClick={() => onSelectSources()}
                >
                  Reset
                </Button>
              </div>
              <p className="text-caption-1-regular text-text-secondary pb-2">
                Choose what to cite. While focused, Flux skips web search and
                memory.
              </p>
              <div className="border-separator-border relative border-t">
                <div
                  className="flex max-h-56 flex-col gap-1 overflow-y-auto pt-1"
                  onScroll={fade.onScroll}
                >
                  {sources.map(({ id, title }) => (
                    <Checkbox
                      key={id}
                      size="sm"
                      className="hover:bg-background-secondary-hover rounded-md p-1"
                      isSelected={sourceIds?.includes(id) ?? false}
                      onChange={(checked) => {
                        const next = checked
                          ? [...(sourceIds ?? []), id]
                          : sourceIds?.filter((key) => key !== id);
                        onSelectSources(next?.length ? next : undefined);
                      }}
                    >
                      <span className="block max-w-52 truncate" title={title}>
                        {title}
                      </span>
                    </Checkbox>
                  ))}
                </div>
                <ScrollFade progress={fade.progress} />
              </div>
            </Popover>
          </PopoverTrigger>
        )}
      </div>
    </div>
  );
}
