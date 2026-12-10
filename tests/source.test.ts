import { beforeEach, describe, expect, it, mock } from "bun:test";
import { mockEnv } from "./setup-env";

mockEnv();

const mockUploadToStorage = mock(async () => ({
  key: "workspaces/ws-1/files/123-notes.pdf",
  bucket: "test-bucket",
  url: "https://r2.example.com/workspaces/ws-1/files/123-notes.pdf",
}));
const mockDeleteFromStorage = mock(async () => {});
const mockSourceCreate = mock(async () => {
  throw new Error("PostgreSQL insert failed");
});

mock.module("@/server/modules/workspace/workspace.service", () => ({
  getWorkspaceById: mock(async (id: string, userId: string) => ({
    id,
    userId,
    title: "Test Workspace",
    defaultModel: "gpt-5.4-mini",
  })),
  getUserWorkspaces: mock(async () => []),
  createWorkspace: mock(async () => ({})),
  updateWorkspace: mock(async () => ({})),
  deleteWorkspace: mock(async () => ({})),
}));

mock.module("@/lib/parsers", () => ({
  parseFile: mock(async () => ({
    text: "Parsed PDF text",
    sectionCount: 2,
  })),
  extensionToSourceType: mock(() => "PDF"),
  chunkPages: mock(() => []),
  chunkText: mock(() => []),
  getYoutubeTranscript: mock(async () => ({})),
}));

mock.module("@/lib/integrations", () => ({
  uploadToStorage: mockUploadToStorage,
  deleteFromStorage: mockDeleteFromStorage,
  scrapeUrl: mock(async () => ({})),
}));

mock.module("@/lib/ai", () => ({
  deleteVectorsBySourceId: mock(async () => {}),
  deleteVectorsBySourceIds: mock(async () => {}),
  generateEmbeddings: mock(async () => []),
  upsertVectors: mock(async () => {}),
  getUserMemories: mock(async () => []),
  getUserMemoryById: mock(async () => null),
  addMemory: mock(async () => null),
  updateUserMemory: mock(async () => null),
  deleteUserMemory: mock(async () => null),
}));

mock.module("@/server/modules/source/source.repository", () => ({
  SourceRepository: {
    create: mockSourceCreate,
    findByWorkspaceId: mock(async () => []),
    findById: mock(async () => null),
    update: mock(async () => null),
    delete: mock(async () => null),
    deleteMany: mock(async () => []),
  },
}));

mock.module("@/server/modules/source/source-chunk.repository", () => ({
  SourceChunkRepository: {
    deleteBySourceId: mock(async () => {}),
    deleteBySourceIds: mock(async () => {}),
    createMany: mock(async () => []),
  },
}));

mock.module("@/inngest/client", () => ({
  inngest: { send: mock(async () => {}) },
}));

const { SourceService } = await import(
  "@/server/modules/source/source.service"
);

describe("SourceService.importFileSource R2 orphan cleanup", () => {
  beforeEach(() => {
    mockUploadToStorage.mockClear();
    mockDeleteFromStorage.mockClear();
    mockSourceCreate.mockClear();
  });

  it("deletes uploaded R2 object if DB source creation fails", async () => {
    await expect(
      SourceService.importFileSource("user-1", {
        workspaceId: "ws-1",
        extension: "pdf",
        title: "notes",
        file: {
          data: Buffer.from("%PDF-1.4"),
          filename: "notes.pdf",
          contentType: "application/pdf",
        },
      }),
    ).rejects.toThrow("PostgreSQL insert failed");

    expect(mockUploadToStorage).toHaveBeenCalledTimes(1);
    expect(mockDeleteFromStorage).toHaveBeenCalledWith(
      "workspaces/ws-1/files/123-notes.pdf",
    );
  });
});
