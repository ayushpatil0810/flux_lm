import { NextRequest } from "next/server";
import { ApiResponse } from "@/server/utils/api-response";
import { asyncHandler } from "@/server/utils/async-handler";
import { getAuthenticatedUser } from "@/server/utils/auth-utils";
import { parseValidatedBody } from "@/server/utils/request";
import * as workspaceService from "./workspace.service";
import {
  createWorkspaceSchema,
  updateWorkspaceSchema,
} from "./workspace.validator";

/**
 * Handles GET /api/workspaces
 * Fetches all workspaces created by the authenticated user.
 */
export const listWorkspacesHandler = asyncHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  const workspaces = await workspaceService.getUserWorkspaces(user.id);
  return ApiResponse.success(workspaces);
});

/**
 * Handles GET /api/workspaces/[id]
 * Fetches a single workspace by ID if owned by the authenticated user.
 */
export const getWorkspaceHandler = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    const { id } = await params;
    const ws = await workspaceService.getWorkspaceById(id, user.id);
    return ApiResponse.success(ws);
  },
);

/**
 * Handles POST /api/workspaces
 * Validates body payload and creates a new workspace for the authenticated user.
 */
export const createWorkspaceHandler = asyncHandler(async (req: NextRequest) => {
  const user = await getAuthenticatedUser(req);
  const input = await parseValidatedBody(req, createWorkspaceSchema);

  const ws = await workspaceService.createWorkspace(user.id, input);
  return ApiResponse.created(ws, "Workspace created successfully");
});

/**
 * Handles PATCH /api/workspaces/[id]
 * Validates body payload and updates an existing workspace.
 */
export const updateWorkspaceHandler = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    const { id } = await params;
    const input = await parseValidatedBody(req, updateWorkspaceSchema);

    const updated = await workspaceService.updateWorkspace(id, user.id, input);
    return ApiResponse.success(updated, "Workspace updated successfully");
  },
);

/**
 * Handles DELETE /api/workspaces/[id]
 * Deletes a workspace owned by the authenticated user.
 */
export const deleteWorkspaceHandler = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    const { id } = await params;
    await workspaceService.deleteWorkspace(id, user.id);
    return ApiResponse.success(null, "Workspace deleted successfully");
  },
);
