import type { CitationMetadata } from "@/server/db/schema/types";
import {
  MAX_EVIDENCE,
  MAX_QUERIES_PER_ROUND,
  type Assessment,
  type Evidence,
  type EvidenceResult,
  type ResearchState,
  type Task,
} from "./research-state";

function normalize(text: string) {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function publicTerms(text: string) {
  return normalize(text).match(/[\p{L}\p{N}]+/gu) ?? [];
}

export function taskKey(task: Task) {
  return JSON.stringify([
    task.kind,
    normalize(task.query),
    [...task.sourceIds].sort(),
  ]);
}

export function selectTasks(
  proposed: Task[],
  state: Pick<ResearchState, "attempted" | "question" | "webSearch">,
  readySourceIds: ReadonlySet<string>,
  webAvailable: boolean,
) {
  const attempted = new Set(state.attempted);
  const allowedTerms = new Set(publicTerms(state.question));
  const tasks: Task[] = [];
  for (const task of proposed) {
    if (task.kind === "web") {
      if (!state.webSearch || !webAvailable) continue;
      const terms = publicTerms(task.query);
      if (!terms.length || terms.some((term) => !allowedTerms.has(term)))
        continue;
    } else if (!readySourceIds.size) {
      continue;
    }
    const sourceIds =
      task.kind === "workspace"
        ? [...new Set(task.sourceIds)].filter((id) => readySourceIds.has(id))
        : [];
    if (task.kind === "workspace" && task.sourceIds.length && !sourceIds.length)
      continue;
    const safe = { ...task, sourceIds };
    const key = taskKey(safe);
    if (attempted.has(key)) continue;
    attempted.add(key);
    tasks.push(safe);
    if (tasks.length === MAX_QUERIES_PER_ROUND) break;
  }
  return tasks;
}

export function collectEvidence(
  existing: Evidence[],
  batches: EvidenceResult[][],
) {
  const evidence = [...existing];
  const seen = new Set(existing.map((item) => item.chunkId));
  let workspaceCount = existing.filter(
    (item) => item.kind === "workspace",
  ).length;
  let webCount = existing.length - workspaceCount;
  // Give every query's best hits space before taking lower-ranked hits.
  for (
    let rank = 0;
    rank < Math.max(0, ...batches.map((batch) => batch.length));
    rank++
  ) {
    for (const batch of batches) {
      const item = batch[rank];
      if (!item?.text.trim() || seen.has(item.chunkId)) continue;
      if (evidence.length === MAX_EVIDENCE) return evidence;
      seen.add(item.chunkId);
      const id =
        item.kind === "workspace" ? String(++workspaceCount) : `W${++webCount}`;
      evidence.push({ ...item, id, text: item.text.slice(0, 1800) });
    }
  }
  return evidence;
}

export function verifyAssessment(
  assessment: Assessment,
  evidence: Evidence[],
): Assessment {
  const byId = new Map(evidence.map((item) => [item.id, item]));
  const supported = ({
    id,
    quote,
  }: Assessment["findings"][number]["support"][number]) => {
    const text = byId.get(id)?.text;
    return (
      text &&
      normalize(quote).length >= 12 &&
      normalize(text).includes(normalize(quote))
    );
  };
  return {
    ...assessment,
    findings: assessment.findings
      .map((finding) => ({
        ...finding,
        support: finding.support.filter(supported),
      }))
      .filter((finding) => finding.support.length > 0),
    conflicts: assessment.conflicts
      .map((conflict) => ({
        ...conflict,
        support: conflict.support.filter(supported),
      }))
      .filter(
        (conflict) =>
          new Set(conflict.support.map(({ id }) => byId.get(id)?.sourceId))
            .size >= 2,
      ),
  };
}

export function publicSourceUrl(value: string | undefined) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (
      (url.protocol === "https:" || url.protocol === "http:") &&
      !url.username &&
      !url.password
    ) {
      url.hash = "";
      return url.href;
    }
  } catch {
    // Search results can contain malformed URLs.
  }
}

export function citationsForAnswer(
  evidence: Evidence[],
  ids: string[],
  assessment?: Assessment | null,
): CitationMetadata[] {
  const quotes = [...(assessment?.findings ?? []), ...(assessment?.conflicts ?? [])]
    .flatMap((finding) => finding.support);
  const byId = new Map(evidence.map((item) => [item.id, item]));
  return [...new Set(ids)].flatMap((id) => {
    const item = byId.get(id);
    if (!item) return [];
    const {
      sourceId,
      sourceTitle,
      sourceType,
      chunkId,
      chunkIndex,
      page,
      score,
      url,
      text,
    } = item;
    const quote = quotes.find((support) => support.id === id)?.quote;
    const timestamp = sourceType === "YOUTUBE"
      ? text.match(/\[(\d{1,2}:\d{2}(?::\d{2})?)\]/)?.[1]
      : undefined;
    return [
      {
        timestamp,
        label: id,
        sourceId,
        sourceTitle,
        sourceType,
        chunkId,
        chunkIndex,
        page,
        score,
        url,
        excerpt: quote ?? text.slice(0, 280),
      },
    ];
  });
}

export function createCitationFilter(evidence: Evidence[]) {
  const valid = new Set(evidence.map((item) => item.id));
  const ids = new Set<string>();
  let pending = "";
  return {
    ids,
    write(chunk: string, done = false) {
      const text = pending + chunk;
      let result = "";
      let cursor = 0;
      pending = "";
      for (const match of text.matchAll(/\[(W?\d+)\]/gi)) {
        if (match.index < cursor) continue;
        result += text.slice(cursor, match.index);
        cursor = match.index + match[0].length;
        if (text[cursor] === "(") {
          const end = text.indexOf(")", cursor + 1);
          cursor = end < 0 ? text.length : end + 1;
        }
        if (!done && cursor === text.length) {
          pending = text.slice(match.index);
          return result;
        }
        const id = match[1].toUpperCase();
        if (valid.has(id)) {
          ids.add(id);
          result += `[${id}]`;
        }
      }
      const rest = text.slice(cursor);
      const incomplete = rest.match(/\[(?:W)?\d*$/i)?.[0] ?? "";
      if (!done) pending = incomplete;
      return result + (incomplete ? rest.slice(0, -incomplete.length) : rest);
    },
  };
}
