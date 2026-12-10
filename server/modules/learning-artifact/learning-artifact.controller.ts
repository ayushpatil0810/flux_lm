import { NextRequest } from "next/server";
import { ApiResponse } from "@/server/utils/api-response";
import { asyncHandler } from "@/server/utils/async-handler";
import { getAuthenticatedUser } from "@/server/utils/auth-utils";
import { checkRateLimit } from "@/server/utils/rate-limiter";
import { parseValidatedBody } from "@/server/utils/request";
import { LearningArtifactService } from "./learning-artifact.service";
import {
  createArtifactSchema,
  updateArtifactSchema,
} from "./learning-artifact.validator";

async function getContext(
  req: NextRequest,
  params: Promise<{ id: string; artifactId: string }>,
) {
  const user = await getAuthenticatedUser(req);
  const { id: workspaceId, artifactId } = await params;
  return { user, workspaceId, artifactId };
}

/**
 * Handles GET /api/workspaces/[id]/artifacts
 * Fetches all artifacts for a workspace.
 */
export const listArtifacts = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    const { id: workspaceId } = await params;
    const artifacts = await LearningArtifactService.listArtifactsForWorkspace(
      workspaceId,
      user.id,
    );
    return ApiResponse.success(artifacts);
  },
);

/**
 * Handles GET /api/workspaces/[id]/artifacts/[artifactId]
 * Fetches a single artifact by ID.
 */
export const getArtifact = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string; artifactId: string }> },
  ) => {
    const { user, workspaceId, artifactId } = await getContext(req, params);
    const artifact = await LearningArtifactService.getArtifactForWorkspace(
      workspaceId,
      artifactId,
      user.id,
    );
    return ApiResponse.success(artifact);
  },
);

/**
 * Handles POST /api/workspaces/[id]/artifacts
 * Creates a new artifact request and queues processing.
 */
export const createArtifact = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> },
  ) => {
    const user = await getAuthenticatedUser(req);
    await checkRateLimit(`artifact:${user.id}`, {
      maxRequests: 10,
      windowMs: 60 * 1000,
    });
    const { id: workspaceId } = await params;
    const input = await parseValidatedBody(req, createArtifactSchema);

    const newArtifact = await LearningArtifactService.createArtifactForWorkspace(
      workspaceId,
      user.id,
      input,
    );
    return ApiResponse.created(newArtifact, "Artifact generation queued");
  },
);

/**
 * Handles PATCH /api/workspaces/[id]/artifacts/[artifactId]
 * Updates an artifact (e.g. title).
 */
export const updateArtifact = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string; artifactId: string }> },
  ) => {
    const { user, workspaceId, artifactId } = await getContext(req, params);
    const input = await parseValidatedBody(req, updateArtifactSchema);

    const updated = await LearningArtifactService.updateArtifactForWorkspace(
      workspaceId,
      artifactId,
      user.id,
      input,
    );
    return ApiResponse.success(updated, "Artifact updated successfully");
  },
);

/**
 * Handles DELETE /api/workspaces/[id]/artifacts/[artifactId]
 * Deletes a single artifact.
 */
export const deleteArtifact = asyncHandler(
  async (
    req: NextRequest,
    { params }: { params: Promise<{ id: string; artifactId: string }> },
  ) => {
    const { user, workspaceId, artifactId } = await getContext(req, params);
    await LearningArtifactService.deleteArtifactForWorkspace(
      workspaceId,
      artifactId,
      user.id,
    );
    return ApiResponse.success(null, "Artifact deleted successfully");
  },
);
