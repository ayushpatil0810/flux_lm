"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft02Icon,
  ArrowRight02Icon,
  Tick02Icon,
  Cancel01Icon,
  Task01Icon,
  WorkflowCircle01Icon,
} from "@/components/foundations/icons";

import type { LearningArtifact, LearningArtifactContent } from "@/lib/api";
import { Button } from "@/components/base/buttons/button";
import { Kbd } from "@/components/base/kbd/kbd";
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@/components/base/segmented-control/segmented-control";
import { Spinner } from "@/components/base/spinner/spinner";
import { FluxMarkdown } from "@/components/flux/shared/flux-markdown";
import { cx } from "@/utils/cx";

const MindmapFlow = dynamic(
  () =>
    import("@/components/flux/artifacts/mindmap-flow").then(
      (mod) => mod.MindmapFlow,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[340px] w-full items-center justify-center rounded-2xl border border-border-button-default bg-background-primary-default">
        <Spinner size="md" />
      </div>
    ),
  },
);

export function ArtifactViewer({
  artifact,
  isExpanded,
}: {
  artifact: LearningArtifact;
  isExpanded?: boolean;
}) {
  const content = React.useMemo(() => {
    const raw = artifact.content;
    if (!raw) return {};
    if (typeof raw === "string") {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return parsed;
      } catch {
        return { markdown: raw, text: raw };
      }
    }
    return raw as LearningArtifactContent;
  }, [artifact.content]);

  switch (artifact.type) {
    case "SUMMARY":
      return (
        <ProseViewer
          text={firstString(
            content.markdown,
            content.summary,
            content.text,
            (content as Record<string, unknown>).content,
          )}
          emptyLabel="This summary has no content."
          isExpanded={isExpanded}
        />
      );
    case "REPORT":
      return <ReportViewer content={content} isExpanded={isExpanded} />;
    case "TAKEAWAYS":
      return <TakeawaysViewer content={content} isExpanded={isExpanded} />;
    case "FLASHCARDS":
      return <FlashcardsViewer content={content} isExpanded={isExpanded} />;
    case "QUIZ":
      return (
        <QuizViewer
          content={content}
          artifactId={artifact.id}
          isExpanded={isExpanded}
        />
      );
    case "MINDMAP":
      return <MindmapViewer content={content} isExpanded={isExpanded} />;
    default:
      return <ViewerFallback label="This artifact cannot be displayed." />;
  }
}

function ViewerFallback({ label }: { label: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-border-button-default bg-background-primary-default px-6 py-12 text-center">
      <p className="text-body-2-regular text-text-secondary">{label}</p>
    </div>
  );
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function firstString(...values: unknown[]): string | null {
  for (const value of values) {
    if (typeof value === "string" && value.trim().length > 0) return value;
  }
  return null;
}

function normalizeStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (item): item is string =>
      typeof item === "string" && item.trim().length > 0,
  );
}

function ProseViewer({
  text,
  emptyLabel,
  isExpanded,
}: {
  text: string | null;
  emptyLabel: string;
  isExpanded?: boolean;
}) {
  if (!text) return <ViewerFallback label={emptyLabel} />;
  return (
    <div
      className={cx(
        "mx-auto w-full",
        isExpanded ? "max-w-4xl px-2 py-2 sm:px-6" : "max-w-3xl",
      )}
    >
      <FluxMarkdown content={text} externalLinks />
    </div>
  );
}

interface ReportSection {
  title: string;
  content: string;
}

function normalizeSections(content: LearningArtifactContent): ReportSection[] {
  const raw = (content as Record<string, unknown>).sections;
  if (!Array.isArray(raw)) return [];
  const sections: ReportSection[] = [];
  for (const entry of raw) {
    const record = asRecord(entry);
    if (
      record &&
      typeof record.title === "string" &&
      typeof record.content === "string"
    ) {
      sections.push({ title: record.title, content: record.content });
    }
  }
  return sections;
}

function ReportViewer({
  content,
  isExpanded,
}: {
  content: LearningArtifactContent;
  isExpanded?: boolean;
}) {
  const sections = normalizeSections(content);
  const fullMarkdown = firstString(
    content.markdown,
    content.text,
    (content as Record<string, unknown>).content,
  );

  if (sections.length === 0) {
    return (
      <ProseViewer
        text={fullMarkdown}
        emptyLabel="This report has no content."
        isExpanded={isExpanded}
      />
    );
  }

  return (
    <div
      className={cx(
        "mx-auto flex w-full flex-col gap-6",
        isExpanded ? "max-w-4xl gap-9 px-2 py-2 sm:px-6" : "max-w-3xl",
      )}
    >
      {sections.map((section, index) => (
        <section key={index} className="space-y-3">
          <h2 className="border-b border-separator-border pb-2 text-headline-semibold text-text-primary">
            {section.title}
          </h2>
          <FluxMarkdown content={section.content} externalLinks />
        </section>
      ))}
    </div>
  );
}

function TakeawaysViewer({
  content,
  isExpanded,
}: {
  content: LearningArtifactContent;
  isExpanded?: boolean;
}) {
  const items = normalizeStringList(content.takeaways ?? content.items);
  if (items.length === 0) {
    return <ViewerFallback label="No takeaways found." />;
  }
  return (
    <ol
      className={cx(
        "mx-auto w-full space-y-4",
        isExpanded ? "max-w-3xl space-y-5 px-2 py-2 sm:px-6" : "max-w-2xl",
      )}
    >
      {items.map((item, index) => (
        <li
          key={index}
          className="flex items-start gap-3.5 rounded-2xl bg-background-primary-default p-3.5 shadow-2xs"
        >
          <span
            aria-hidden
            className="mt-0.5 shrink-0 font-mono text-caption-1-semibold text-text-accent"
          >
            {String(index + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0 flex-1">
            <FluxMarkdown content={item} externalLinks />
          </div>
        </li>
      ))}
    </ol>
  );
}

interface Flashcard {
  front: string;
  back: string;
}

function normalizeCards(content: LearningArtifactContent): Flashcard[] {
  const raw = Array.isArray(content.cards)
    ? content.cards
    : Array.isArray(content.flashcards)
      ? content.flashcards
      : [];
  const cards: Flashcard[] = [];
  for (const entry of raw) {
    const record = asRecord(entry);
    if (!record) continue;
    const front = firstString(record.front, record.question);
    const back = firstString(record.back, record.answer);
    if (front && back) cards.push({ front, back });
  }
  return cards;
}

function FlashcardsViewer({
  content,
  isExpanded,
}: {
  content: LearningArtifactContent;
  isExpanded?: boolean;
}) {
  const cards = React.useMemo(() => normalizeCards(content), [content]);
  const [index, setIndex] = React.useState(0);
  const [flipped, setFlipped] = React.useState(false);

  if (cards.length === 0) {
    return <ViewerFallback label="No flashcards found." />;
  }

  const current = cards[Math.min(index, cards.length - 1)];

  function go(delta: number) {
    setFlipped(false);
    setIndex((value) => (value + delta + cards.length) % cards.length);
  }

  return (
    <div
      className={cx(
        "mx-auto w-full select-none",
        isExpanded ? "max-w-2xl py-4 md:max-w-3xl" : "max-w-xl",
      )}
    >
      <div
        tabIndex={0}
        role="button"
        aria-pressed={flipped}
        aria-label={
          flipped
            ? "Card flipped to answer. Press Space or click to show prompt."
            : "Card showing prompt. Press Space or click to show answer."
        }
        onClick={() => setFlipped((value) => !value)}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            setFlipped((value) => !value);
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            go(-1);
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            go(1);
          }
        }}
        className={cx(
          "group relative w-full cursor-pointer rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring",
          isExpanded
            ? "min-h-[340px] sm:min-h-[380px]"
            : "min-h-[250px] sm:min-h-[280px]",
        )}
        style={{ perspective: 1200 }}
      >
        <div
          className={cx(
            "relative w-full rounded-3xl transition-transform duration-500 [transform-style:preserve-3d]",
            isExpanded
              ? "min-h-[340px] sm:min-h-[380px]"
              : "min-h-[250px] sm:min-h-[280px]",
          )}
          style={{
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* Front Face */}
          <div
            className="absolute inset-0 flex h-full w-full flex-col justify-between rounded-3xl border border-border-button-default bg-background-primary-default p-5 text-center shadow-card transition-shadow group-hover:shadow-md [backface-visibility:hidden] sm:p-7"
            style={{ backfaceVisibility: "hidden" }}
          >
            <div className="flex w-full items-center justify-between">
              <span className="inline-flex items-center rounded-full bg-background-secondary-default px-2.5 py-0.5 font-mono text-caption-1-semibold text-text-accent">
                Prompt
              </span>
              <span className="font-mono text-caption-1-medium text-text-tertiary">
                {index + 1} / {cards.length}
              </span>
            </div>

            <div className="my-auto flex items-center justify-center px-2 py-4">
              <p className="text-title-3-medium break-words text-text-primary sm:text-title-2-medium">
                {current.front}
              </p>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-caption-1-regular text-text-tertiary">
              <span>Click or press</span>
              <Kbd>Space</Kbd>
              <span>to reveal</span>
            </div>
          </div>

          {/* Back Face */}
          <div
            className="absolute inset-0 flex h-full w-full flex-col justify-between rounded-3xl border border-border-accent-subtle bg-background-primary-default p-5 text-center shadow-card transition-shadow group-hover:shadow-md [backface-visibility:hidden] sm:p-7"
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <div className="flex w-full items-center justify-between">
              <span className="inline-flex items-center rounded-full bg-badge-new-background px-2.5 py-0.5 font-mono text-caption-1-semibold text-badge-new-text">
                Answer
              </span>
              <span className="font-mono text-caption-1-medium text-text-tertiary">
                {index + 1} / {cards.length}
              </span>
            </div>

            <div className="my-auto flex items-center justify-center px-2 py-4">
              <p className="text-headline-medium break-words text-text-primary sm:text-title-3-medium">
                {current.back}
              </p>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-caption-1-regular text-text-tertiary">
              <span>Click or press</span>
              <Kbd>Space</Kbd>
              <span>to flip back</span>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2">
        <Button
          variant="secondary"
          size="small"
          leadingIcon={ArrowLeft02Icon}
          onClick={() => go(-1)}
        >
          Previous
        </Button>

        <div className="flex flex-col items-center gap-1.5 px-2">
          <span
            className="font-mono text-caption-1-medium whitespace-nowrap text-text-secondary"
            aria-live="polite"
          >
            {index + 1} of {cards.length}
          </span>
          <div className="h-1 w-16 overflow-hidden rounded-full bg-background-tertiary-default">
            <div
              className="h-full rounded-full bg-accent-500 transition-all duration-300"
              style={{
                width: `${((index + 1) / cards.length) * 100}%`,
              }}
            />
          </div>
        </div>

        <Button
          variant="secondary"
          size="small"
          trailingIcon={ArrowRight02Icon}
          onClick={() => go(1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

function normalizeQuestions(content: LearningArtifactContent): QuizQuestion[] {
  const raw = Array.isArray(content.questions)
    ? content.questions
    : Array.isArray(content.quiz)
      ? content.quiz
      : [];
  const questions: QuizQuestion[] = [];
  for (const entry of raw) {
    const record = asRecord(entry);
    if (!record || typeof record.question !== "string") continue;
    const options = Array.isArray(record.options)
      ? record.options.filter(
          (option): option is string => typeof option === "string",
        )
      : [];
    const correctIndex =
      typeof record.correctIndex === "number"
        ? record.correctIndex
        : typeof record.answerIndex === "number"
          ? record.answerIndex
          : null;
    if (
      options.length < 2 ||
      correctIndex === null ||
      correctIndex < 0 ||
      correctIndex >= options.length
    ) {
      continue;
    }
    questions.push({
      question: record.question,
      options,
      correctIndex,
      explanation:
        typeof record.explanation === "string" ? record.explanation : undefined,
    });
  }
  return questions;
}

function QuizViewer({
  content,
  artifactId,
  isExpanded,
}: {
  content: LearningArtifactContent;
  artifactId?: string;
  isExpanded?: boolean;
}) {
  const questions = React.useMemo(() => normalizeQuestions(content), [content]);
  const storageKey = artifactId ? `flux_quiz_answers_${artifactId}` : null;
  const [selections, setSelections] = React.useState<Record<number, number>>(
    {},
  );

  React.useEffect(() => {
    if (!storageKey || typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setSelections(parsed);
          return;
        }
      }
    } catch {
      // ignore
    }
    setSelections({});
  }, [storageKey]);

  const handleSelect = React.useCallback(
    (questionIndex: number, optionIndex: number) => {
      setSelections((current) => {
        const next = { ...current, [questionIndex]: optionIndex };
        if (storageKey && typeof window !== "undefined") {
          try {
            window.localStorage.setItem(storageKey, JSON.stringify(next));
          } catch {
            // ignore
          }
        }
        return next;
      });
    },
    [storageKey],
  );

  const handleStartOver = React.useCallback(() => {
    setSelections({});
    if (storageKey && typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    }
  }, [storageKey]);

  if (questions.length === 0) {
    return <ViewerFallback label="No questions found." />;
  }

  const answeredCount = Object.keys(selections).length;
  const correctCount = questions.reduce(
    (count, question, index) =>
      selections[index] === question.correctIndex ? count + 1 : count,
    0,
  );

  return (
    <div
      className={cx(
        "mx-auto w-full",
        isExpanded ? "max-w-3xl py-2 md:max-w-4xl" : "max-w-2xl",
      )}
    >
      <div className="mb-5 flex items-center justify-between gap-4 border-b border-separator-border pb-3">
        <p className="text-body-2-medium text-text-secondary">
          {answeredCount} of {questions.length} answered
          {answeredCount === questions.length
            ? ` · ${correctCount} correct`
            : ""}
        </p>
        <Button
          variant="ghost"
          size="xs"
          onClick={handleStartOver}
          disabled={answeredCount === 0}
        >
          Start over
        </Button>
      </div>

      <ol className="space-y-6">
        {questions.map((question, questionIndex) => {
          const selection = selections[questionIndex];
          const answered = selection !== undefined;
          return (
            <li
              key={questionIndex}
              className="rounded-2xl bg-background-primary-default p-4 shadow-2xs"
            >
              <p className="text-body-medium text-text-primary">
                <span className="me-2 font-mono text-caption-1-semibold text-text-tertiary">
                  {questionIndex + 1}.
                </span>
                {question.question}
              </p>

              <div
                className="mt-3 grid gap-2"
                role="group"
                aria-label={`Options for question ${questionIndex + 1}`}
              >
                {question.options.map((option, optionIndex) => {
                  const isCorrect = optionIndex === question.correctIndex;
                  const isChosen = selection === optionIndex;
                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      disabled={answered}
                      onClick={() => handleSelect(questionIndex, optionIndex)}
                      className={cx(
                        "flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-start text-body-2-regular transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring disabled:cursor-default",
                        !answered &&
                          "border-border-button-default bg-background-secondary-default hover:border-border-button-hover hover:bg-background-secondary-hover",
                        answered &&
                          isCorrect &&
                          "border-state-success-base bg-background-secondary-default text-text-primary",
                        answered &&
                          isChosen &&
                          !isCorrect &&
                          "border-border-error-default bg-background-tertiary-error text-text-error-primary",
                        answered &&
                          !isCorrect &&
                          !isChosen &&
                          "border-separator-border bg-background-secondary-default/50 text-text-tertiary opacity-70",
                      )}
                    >
                      <span className="min-w-0 flex-1">{option}</span>
                      {answered && isCorrect ? (
                        <span className="inline-flex shrink-0 items-center gap-1 text-caption-1-semibold text-state-success-text">
                          <Tick02Icon className="size-4" aria-hidden />
                          Correct
                        </span>
                      ) : null}
                      {answered && isChosen && !isCorrect ? (
                        <span className="inline-flex shrink-0 items-center gap-1 text-caption-1-semibold text-text-error-primary">
                          <Cancel01Icon className="size-4" aria-hidden />
                          Your answer
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              {answered && question.explanation ? (
                <p className="mt-3 border-s-2 border-accent-500 ps-3 text-body-2-regular leading-relaxed text-text-secondary">
                  {question.explanation}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

interface MindmapNodeItem {
  id: string;
  label: string;
}

interface MindmapEdgeItem {
  source: string;
  target: string;
}

interface MindmapTreeNode extends MindmapNodeItem {
  children: MindmapTreeNode[];
}

function normalizeMindmap(content: LearningArtifactContent): {
  nodes: MindmapNodeItem[];
  edges: MindmapEdgeItem[];
} {
  const rawNodes = Array.isArray(content.nodes) ? content.nodes : [];
  const rawEdges = Array.isArray(content.edges) ? content.edges : [];
  const nodes: MindmapNodeItem[] = [];
  const edges: MindmapEdgeItem[] = [];
  for (const entry of rawNodes) {
    const record = asRecord(entry);
    if (
      record &&
      typeof record.id === "string" &&
      typeof record.label === "string"
    ) {
      nodes.push({ id: record.id, label: record.label });
    }
  }
  for (const entry of rawEdges) {
    const record = asRecord(entry);
    if (
      record &&
      typeof record.source === "string" &&
      typeof record.target === "string"
    ) {
      edges.push({ source: record.source, target: record.target });
    }
  }
  return { nodes, edges };
}

function buildTree(
  nodes: MindmapNodeItem[],
  edges: MindmapEdgeItem[],
): MindmapTreeNode[] {
  const byId = new Map<string, MindmapTreeNode>(
    nodes.map((node) => [node.id, { ...node, children: [] }]),
  );
  const hasParent = new Set<string>();
  for (const edge of edges) {
    if (edge.source === edge.target) continue;
    const parent = byId.get(edge.source);
    const child = byId.get(edge.target);
    if (parent && child && !hasParent.has(edge.target)) {
      parent.children.push(child);
      hasParent.add(edge.target);
    }
  }
  const roots: MindmapTreeNode[] = [];
  for (const node of byId.values()) {
    if (!hasParent.has(node.id)) roots.push(node);
  }
  if (roots.length === 0 && byId.size > 0) {
    roots.push(byId.values().next().value as MindmapTreeNode);
  }
  return roots;
}

function MindmapBranch({
  node,
  ancestry,
  isRoot,
}: {
  node: MindmapTreeNode;
  ancestry: ReadonlySet<string>;
  isRoot?: boolean;
}) {
  const next = new Set(ancestry).add(node.id);
  const children = node.children.filter((child) => !next.has(child.id));
  return (
    <li>
      <span
        className={
          isRoot
            ? "text-headline-semibold text-text-primary"
            : "text-body-2-regular text-text-primary"
        }
      >
        {node.label}
      </span>
      {children.length > 0 ? (
        <ul className="mt-1.5 ms-3 space-y-1.5 border-s border-separator-border ps-4">
          {children.map((child) => (
            <MindmapBranch key={child.id} node={child} ancestry={next} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function MindmapViewer({
  content,
  isExpanded,
}: {
  content: LearningArtifactContent;
  isExpanded?: boolean;
}) {
  const { nodes, edges } = React.useMemo(
    () => normalizeMindmap(content),
    [content],
  );
  const roots = React.useMemo(() => buildTree(nodes, edges), [nodes, edges]);
  const [viewMode, setViewMode] = React.useState<"flow" | "tree">("flow");

  if (nodes.length === 0 && roots.length === 0) {
    return <ViewerFallback label="This mind map has no content." />;
  }

  return (
    <div
      className={cx(
        "mx-auto flex w-full flex-col gap-4",
        isExpanded ? "h-full max-w-none" : "max-w-5xl",
      )}
    >
      <div className="flex flex-col gap-2 px-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-caption-1-medium text-text-secondary">
          {nodes.length} concepts · {edges.length} connections
        </p>

        <SegmentedControl
          aria-label="Mind map view"
          selectedKeys={[viewMode]}
          onSelectionChange={(keys) => {
            const next = [...(keys as Set<string>)][0];
            if (next === "flow" || next === "tree") setViewMode(next);
          }}
        >
          <SegmentedControlItem id="flow" className="gap-1.5">
            <WorkflowCircle01Icon className="size-3.5" aria-hidden />
            <span>Diagram</span>
          </SegmentedControlItem>
          <SegmentedControlItem id="tree" className="gap-1.5">
            <Task01Icon className="size-3.5" aria-hidden />
            <span>Outline</span>
          </SegmentedControlItem>
        </SegmentedControl>
      </div>

      {viewMode === "flow" ? (
        <MindmapFlow
          nodes={nodes}
          edges={edges}
          className={
            isExpanded
              ? "h-[calc(100dvh-210px)] min-h-[540px] md:min-h-[620px]"
              : undefined
          }
        />
      ) : (
        <div className="rounded-2xl bg-background-primary-default p-5 shadow-2xs">
          <ul className="space-y-2">
            {roots.map((node) => (
              <MindmapBranch
                key={node.id}
                node={node}
                ancestry={new Set()}
                isRoot
              />
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
