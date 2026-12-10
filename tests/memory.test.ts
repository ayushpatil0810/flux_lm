import { beforeEach, describe, expect, it, mock } from "bun:test";
import { NextRequest } from "next/server";
import { mockEnv } from "./setup-env";

mockEnv();

const mockGetAuthenticatedUser = mock(async () => ({ id: "user-1" }));
const mockGetUserMemories = mock(async () => []);
const mockGetUserMemoryById = mock(
  async (memoryId: string, userId: string): Promise<{ id: string; userId: string } | null> =>
    userId === "user-1" ? { id: memoryId, userId: "user-1" } : null,
);
const mockAddMemory = mock(async () => ({ id: "mem-1" }));
const mockUpdateUserMemory = mock(async (id: string, text: string) => ({
  id,
  memory: text,
}));
const mockDeleteUserMemory = mock(async () => ({ message: "deleted" }));

mock.module("@/server/utils/auth-utils", () => ({
  getAuthenticatedUser: mockGetAuthenticatedUser,
}));

mock.module("@/lib/ai", () => ({
  getUserMemories: mockGetUserMemories,
  getUserMemoryById: mockGetUserMemoryById,
  addMemory: mockAddMemory,
  updateUserMemory: mockUpdateUserMemory,
  deleteUserMemory: mockDeleteUserMemory,
  deleteVectorsBySourceId: mock(async () => {}),
  deleteVectorsBySourceIds: mock(async () => {}),
  generateEmbeddings: mock(async () => []),
  upsertVectors: mock(async () => {}),
}));

const { updateMemoryHandler, deleteMemoryHandler } = await import(
  "@/server/modules/memory/memory.controller"
);

describe("MemoryController ownership enforcement", () => {
  beforeEach(() => {
    mockGetAuthenticatedUser.mockClear();
    mockGetUserMemoryById.mockClear();
    mockUpdateUserMemory.mockClear();
    mockDeleteUserMemory.mockClear();

    mockGetAuthenticatedUser.mockImplementation(async () => ({ id: "user-2" }));
    mockGetUserMemoryById.mockImplementation(async (memoryId, userId) =>
      userId === "user-1" ? { id: memoryId, userId: "user-1" } : null,
    );
  });

  it("returns 404 when a different user tries to update a memory", async () => {
    const req = new NextRequest("http://localhost/api/memories/mem-1", {
      method: "PATCH",
      body: JSON.stringify({ text: "tampered memory" }),
      headers: { "Content-Type": "application/json" },
    });

    const res = await updateMemoryHandler(req, {
      params: Promise.resolve({ id: "mem-1" }),
    });

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      success: false,
      error: "Memory not found",
      details: null,
    });
    expect(mockGetUserMemoryById).toHaveBeenCalledWith("mem-1", "user-2");
    expect(mockUpdateUserMemory).not.toHaveBeenCalled();
  });

  it("returns 404 when a different user tries to delete a memory", async () => {
    const req = new NextRequest("http://localhost/api/memories/mem-1", {
      method: "DELETE",
    });

    const res = await deleteMemoryHandler(req, {
      params: Promise.resolve({ id: "mem-1" }),
    });

    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({
      success: false,
      error: "Memory not found",
      details: null,
    });
    expect(mockGetUserMemoryById).toHaveBeenCalledWith("mem-1", "user-2");
    expect(mockDeleteUserMemory).not.toHaveBeenCalled();
  });

  it("updates and deletes when called by the memory owner", async () => {
    mockGetAuthenticatedUser.mockImplementation(async () => ({ id: "user-1" }));

    const patchReq = new NextRequest("http://localhost/api/memories/mem-1", {
      method: "PATCH",
      body: JSON.stringify({ text: "updated text" }),
      headers: { "Content-Type": "application/json" },
    });
    const patchRes = await updateMemoryHandler(patchReq, {
      params: Promise.resolve({ id: "mem-1" }),
    });
    expect(patchRes.status).toBe(200);
    expect(mockUpdateUserMemory).toHaveBeenCalledWith("mem-1", "updated text");

    const deleteReq = new NextRequest("http://localhost/api/memories/mem-1", {
      method: "DELETE",
    });
    const deleteRes = await deleteMemoryHandler(deleteReq, {
      params: Promise.resolve({ id: "mem-1" }),
    });
    expect(deleteRes.status).toBe(200);
    expect(mockDeleteUserMemory).toHaveBeenCalledWith("mem-1");
  });

  it("returns 400 Invalid JSON payload on malformed PATCH body", async () => {
    mockGetAuthenticatedUser.mockImplementation(async () => ({ id: "user-1" }));

    const req = new NextRequest("http://localhost/api/memories/mem-1", {
      method: "PATCH",
      body: "{ invalid json",
      headers: { "Content-Type": "application/json" },
    });

    const res = await updateMemoryHandler(req, {
      params: Promise.resolve({ id: "mem-1" }),
    });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({
      success: false,
      error: "Invalid JSON payload",
      details: null,
    });
  });
});
