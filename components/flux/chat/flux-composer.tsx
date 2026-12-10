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

import type { ChatModel } from "@/lib/api";
import { CHAT_MODELS } from "@/lib/constants";

const MODEL_LABELS: Record<ChatModel, string> = {
  "gpt-5.4-mini": "GPT-5.4 mini",
  "gpt-5.4-nano": "GPT-5.4 nano",
};
import {
  Dropdown,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { ComposerLoader } from "@/components/application/composer-loader/composer-loader";
import { ChevronDownSmall } from "@/components/foundations/icons/chevrons";
import { cx } from "@/utils/cx";

export interface FluxComposerProps {
  isStreaming: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  onOpenImportSource: () => void;
  model: ChatModel;
  onModelChange: (model: ChatModel) => void;
  webSearch: boolean;
  onWebSearchChange: (enabled: boolean) => void;
  sourceCount: number;
  messageCount: number;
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
  sourceCount,
  messageCount,
  className,
}: FluxComposerProps) {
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
    <div className={cx("flex w-full flex-col gap-2", className)}>
      <ComposerLoader active={isStreaming} radius={multiline ? 26 : undefined}>
        <form
          onSubmit={handleSubmit}
          className={cx(
            "flex min-h-[52px] w-full gap-2 p-2 transition-[border-radius] duration-150",
            multiline ? "items-end rounded-[26px]" : "items-center rounded-full",
            isStreaming
              ? "bg-transparent"
              : "bg-background-primary-default shadow-xs",
          )}
        >
          {/* Left Circular Add Source Button */}
          <button
            type="button"
            onClick={onOpenImportSource}
            aria-label="Add source"
            title="Add source"
            className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-ai-chat-composer-add-background text-foreground-icon-primary transition-colors duration-150 ease hover:bg-ai-chat-composer-add-hover-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
          >
            <RiAddLine className="size-5" aria-hidden />
          </button>

          {/* Auto-growing Text Field */}
          <label className="sr-only" htmlFor="flux-composer-input">
            Ask a question
          </label>
          <textarea
            id="flux-composer-input"
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              sourceCount === 0
                ? "Add a source or ask anything..."
                : "Ask a question about your sources..."
            }
            className="max-h-[120px] min-h-5 min-w-0 flex-1 resize-none bg-transparent py-1.5 text-body-regular leading-5 text-text-primary caret-text-primary outline-none placeholder:text-text-tertiary"
          />

          {/* Compact Inline Controls: Web Search + Model Picker + Send/Stop */}
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onWebSearchChange(!webSearch)}
              aria-pressed={webSearch}
              aria-label="Toggle web search"
              title={webSearch ? "Web search enabled" : "Enable web search"}
              className={cx(
                "flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-2.5 text-body-2-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
                webSearch
                  ? "bg-accent-50 text-accent-700"
                  : "text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary",
              )}
            >
              <RiGlobalLine
                className={cx(
                  "size-4 shrink-0",
                  webSearch ? "text-accent-600" : "text-foreground-icon-secondary",
                )}
                aria-hidden
              />
              <span className="hidden sm:inline">Search</span>
            </button>

            <Dropdown isOpen={modelOpen} onOpenChange={setModelOpen}>
              <DropdownTrigger
                aria-label={`Model: ${MODEL_LABELS[model]}`}
                className="flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 text-body-2-medium text-text-secondary transition-colors hover:bg-background-secondary-hover hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
              >
                <RiSparklingLine
                  className="size-4 shrink-0 text-foreground-icon-secondary"
                  aria-hidden
                />
                <span className="hidden max-w-[13ch] truncate sm:inline">
                  {MODEL_LABELS[model]}
                </span>
                <ChevronDownSmall
                  className="size-3.5 text-foreground-icon-tertiary"
                  aria-hidden
                />
              </DropdownTrigger>

              <DropdownPopover
                aria-label="Select chat model"
                placement="top end"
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
                        className="size-4 shrink-0 text-foreground-icon-secondary"
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1 truncate">
                        {MODEL_LABELS[entry]}
                      </span>
                      {selected ? (
                        <RiCheckLine
                          className="size-4 shrink-0 text-accent-600"
                          aria-hidden
                        />
                      ) : null}
                    </DropdownItem>
                  );
                })}
              </DropdownPopover>
            </Dropdown>

            <div className="ps-1">
              {isStreaming ? (
                <button
                  type="button"
                  onClick={onStop}
                  aria-label="Stop generating"
                  className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-background-secondary-default text-foreground-icon-secondary transition-colors hover:bg-background-secondary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                >
                  <RiStopFill className="size-5" aria-hidden />
                </button>
              ) : (
                <button
                  type="submit"
                  aria-label="Send message"
                  disabled={!canSend}
                  className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-button-primary text-white transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RiArrowUpLine className="size-5" aria-hidden />
                </button>
              )}
            </div>
          </div>
        </form>
      </ComposerLoader>

      {/* Thin 26px Status Row */}
      <div className="flex h-[26px] w-full items-center justify-between px-1.5">
        <div className="flex items-center gap-3">
          <StatusItem
            icon={RiBookOpenLine}
            label={
              sourceCount === 0
                ? "No sources yet"
                : `${sourceCount} ${sourceCount === 1 ? "source" : "sources"}`
            }
          />
          {webSearch ? (
            <StatusItem icon={RiGlobalLine} label="Web search on" />
          ) : null}
        </div>
        <div className="flex items-center gap-3">
          <StatusItem
            icon={RiSparklingLine}
            label={messageCount === 0 ? "New chat" : `${messageCount} messages`}
          />
        </div>
      </div>
    </div>
  );
}

function StatusItem({
  icon: Icon,
  label,
}: {
  icon: typeof RiBookOpenLine;
  label: string;
}) {
  return (
    <span className="flex items-center gap-1">
      <Icon
        className="size-4 shrink-0 text-foreground-icon-secondary"
        aria-hidden
      />
      <span className="whitespace-nowrap text-body-2-medium text-text-secondary">
        {label}
      </span>
    </span>
  );
}
