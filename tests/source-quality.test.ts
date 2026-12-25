import { describe, expect, test } from "bun:test";
import { artifactContext } from "@/server/modules/learning-artifact/artifact-context";
import {
  createSourceSchema,
  updateSourceSchema,
} from "@/server/modules/source/source.validator";
import { parseFile } from "@/lib/parsers/file-parser";

describe("source handling", () => {
  test("covers short sources and the end of large documents within budget", () => {
    const text = artifactContext(
      [
        { title: "Book", content: "Start" + "x".repeat(900) + "Conclusion" },
        { title: "Memo", content: "Other perspective" },
      ],
      140,
    );
    expect(text.length).toBeLessThanOrEqual(140);
    expect(text).toContain("Start");
    expect(text).toContain("Conclusion");
    expect(text).toContain("Other perspective");
  });

  test("keeps processing state and storage metadata server-owned", () => {
    const input = {
      title: "Name",
      status: "READY",
      metadata: { storageKey: "untrusted" },
    };
    expect(updateSourceSchema.parse(input)).toEqual({ title: "Name" });
    const fields = {
      workspaceId: "ws",
      type: "TEXT",
      title: "Name",
      content: "Notes",
    };
    expect(createSourceSchema.parse({ ...input, ...fields })).toEqual(fields);
  });

  test("rejects mislabeled documents before parsing", async () => {
    await expect(
      parseFile(Buffer.from("not a document"), "pdf"),
    ).rejects.toThrow("Invalid PDF header");
    await expect(parseFile(Buffer.from("not a zip"), "docx")).rejects.toThrow(
      "Invalid Office document",
    );
    await expect(parseFile(Buffer.from([0, 2, 4]), "txt")).rejects.toThrow(
      "Expected a text file",
    );
  });
});
