import { describe, expect, it } from "bun:test";
import { mockEnv } from "./setup-env";

mockEnv();

const { rrfFuse, deduplicateChunks } = await import("@/lib/ai/rag");

describe("rag helpers", () => {
  it("computes RRF scores and boosts chunks appearing in multiple ranked lists", () => {
    const scores = rrfFuse(
      [
        ["c1", "c2", "c3"],
        ["c2", "c4"],
      ],
      60,
    );

    expect(scores.get("c1")).toBeCloseTo(1 / 61, 10);
    expect(scores.get("c2")).toBeCloseTo(1 / 62 + 1 / 61, 10);
    expect(scores.get("c3")).toBeCloseTo(1 / 63, 10);
    expect(scores.get("c4")).toBeCloseTo(1 / 62, 10);
    expect(scores.get("c2")!).toBeGreaterThan(scores.get("c1")!);
  });

  it("handles empty ranked lists", () => {
    const scores = rrfFuse([[], []]);
    expect(scores.size).toBe(0);
  });

  it("deduplicates adjacent chunks from the same source while keeping distant and cross-source chunks", () => {
    const base = {
      sourceTitle: "Doc",
      sourceType: "TEXT",
      text: "sample",
    };

    const chunks = [
      { ...base, sourceId: "s1", chunkId: "s1-0", chunkIndex: 0, score: 0.9 },
      { ...base, sourceId: "s1", chunkId: "s1-1", chunkIndex: 1, score: 0.85 },
      { ...base, sourceId: "s2", chunkId: "s2-0", chunkIndex: 0, score: 0.8 },
      { ...base, sourceId: "s1", chunkId: "s1-2", chunkIndex: 2, score: 0.75 },
    ];

    const deduped = deduplicateChunks(chunks);
    expect(deduped.map((c) => c.chunkId)).toEqual(["s1-0", "s2-0", "s1-2"]);
  });
});
