import { describe, expect, it } from "bun:test";
import { chunkPages, chunkText } from "@/lib/parsers/chunker";

describe("chunker", () => {
  it("splits paragraphs into sequential indexed chunks with shared metadata", () => {
    const text = [
      "First paragraph with enough words to stay together.",
      "Second paragraph that should split into its own chunk.",
      "Third paragraph at the end.",
    ].join("\n\n");

    const chunks = chunkText(text, {
      chunkSize: 65,
      chunkOverlap: 10,
      metadata: { sourceId: "src-1" },
    });

    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.map((c) => c.index)).toEqual(chunks.map((_, i) => i));
    for (const chunk of chunks) {
      expect(chunk.content.length).toBeGreaterThan(0);
      expect(chunk.metadata).toEqual({ sourceId: "src-1" });
    }
  });

  it("applies overlap when falling back to character-level slicing", () => {
    const unbroken = "a".repeat(25);
    const chunks = chunkText(unbroken, { chunkSize: 10, chunkOverlap: 3 });

    expect(chunks.map((c) => c.content)).toEqual([
      "aaaaaaaaaa",
      "aaaaaaaaaa",
      "aaaaaaaaaa",
      "aaaa",
    ]);
  });

  it("returns empty array for blank text", () => {
    expect(chunkText("   \n\n  ")).toEqual([]);
  });

  it("assigns 1-based page metadata, skips blank pages, and numbers indices globally", () => {
    const pages = [
      "Page one first paragraph.\n\nPage one second paragraph.",
      "   \n  ",
      "Page three content.",
    ];

    const chunks = chunkPages(pages, { chunkSize: 35, chunkOverlap: 5 });

    expect(chunks).toHaveLength(3);
    expect(chunks[0]?.index).toBe(0);
    expect(chunks[0]?.metadata).toEqual({ page: 1 });
    expect(chunks[1]?.index).toBe(1);
    expect(chunks[1]?.metadata).toEqual({ page: 1 });
    expect(chunks[2]?.index).toBe(2);
    expect(chunks[2]?.metadata).toEqual({ page: 3 });
  });
});
