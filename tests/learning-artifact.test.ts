import { beforeEach, describe, expect, it, mock } from "bun:test";
import { mockEnv } from "./setup-env";

mockEnv();

const mockInngestSend = mock(async () => {
  throw new Error("Inngest server unreachable");
});
const mockGetWorkspaceById = mock(async (id: string, userId: string) => ({
  id,
  userId,
  title: "Test Workspace",
  defaultModel: "gpt-5.4-mini",
}));
const mockGatherSourceContext = mock(async () => ({
  text: "Source body text",
  sourceIds: ["src-1"],
}));
const mockGenerateArtifactContent = mock(async () => ({
  markdown: "# Summary",
}));

const pendingArtifact = {
  id: "art-1",
  workspaceId: "ws-1",
  type: "SUMMARY" as const,
  title: "Summary",
  content: null,
  sourceIds: ["src-1"],
  status: "PENDING" as const,
  metadata: null,
  createdAt: new Date(),
  updatedAt: new Date(),
};

const mockRepoCreate = mock(async () => pendingArtifact);
const mockRepoFindById = mock(async () => pendingArtifact);
const mockRepoUpdate = mock(async (id: string, input: Record<string, unknown>) => ({
  ...pendingArtifact,
  id,
  ...input,
}));

mock.module("@/inngest/client", () => ({
  inngest: { send: mockInngestSend },
}));

mock.module("@/server/modules/workspace/workspace.service", () => ({
  getWorkspaceById: mockGetWorkspaceById,
  getUserWorkspaces: mock(async () => []),
  createWorkspace: mock(async () => ({})),
  updateWorkspace: mock(async () => ({})),
  deleteWorkspace: mock(async () => ({})),
}));

mock.module(
  "@/server/modules/learning-artifact/learning-artifact.repository",
  () => ({
    LearningArtifactRepository: {
      create: mockRepoCreate,
      findById: mockRepoFindById,
      update: mockRepoUpdate,
      findByWorkspaceId: mock(async () => []),
      findByIdAndWorkspace: mock(async () => pendingArtifact),
      delete: mock(async () => pendingArtifact),
    },
  }),
);

mock.module(
  "@/server/modules/learning-artifact/learning-artifact-generation",
  () => ({
    gatherSourceContext: mockGatherSourceContext,
    generateArtifactContent: mockGenerateArtifactContent,
  }),
);

const { LearningArtifactService } = await import(
  "@/server/modules/learning-artifact/learning-artifact.service"
);

describe("LearningArtifactService Inngest failure fallback", () => {
  beforeEach(() => {
    mockInngestSend.mockClear();
    mockRepoCreate.mockClear();
    mockRepoFindById.mockClear();
    mockRepoUpdate.mockClear();
    mockGatherSourceContext.mockClear();
    mockGenerateArtifactContent.mockClear();

    mockInngestSend.mockImplementation(async () => {
      throw new Error("Inngest server unreachable");
    });
    mockGenerateArtifactContent.mockImplementation(async () => ({
      markdown: "# Summary",
    }));
  });

  it("falls back to local async processing and marks READY when Inngest dispatch fails", async () => {
    const created = await LearningArtifactService.createArtifactForWorkspace(
      "ws-1",
      "user-1",
      { type: "SUMMARY" },
    );

    expect(created.status).toBe("PENDING");
    expect(mockInngestSend).toHaveBeenCalledTimes(1);

    // Wait for the fire-and-forget local fallback promise to settle
    await new Promise((resolve) => setTimeout(resolve, 25));

    const statuses = mockRepoUpdate.mock.calls.map(
      (call) => (call[1] as { status?: string }).status,
    );
    expect(statuses).toContain("PROCESSING");
    expect(statuses).toContain("READY");
  });

  it("marks artifact FAILED instead of leaving it PENDING when both Inngest and local fallback fail", async () => {
    mockGenerateArtifactContent.mockImplementation(async () => {
      throw new Error("OpenAI rate limit");
    });

    await LearningArtifactService.createArtifactForWorkspace("ws-1", "user-1", {
      type: "SUMMARY",
    });

    await new Promise((resolve) => setTimeout(resolve, 25));

    const failedCall = mockRepoUpdate.mock.calls.find(
      (call) => (call[1] as { status?: string }).status === "FAILED",
    );
    expect(failedCall).toBeDefined();
    expect(failedCall?.[1]).toMatchObject({
      status: "FAILED",
      metadata: { processingError: "OpenAI rate limit" },
    });
  });
});
