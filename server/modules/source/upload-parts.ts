import { DeleteObjectsCommand, GetObjectCommand } from "@aws-sdk/client-s3";
import { z } from "zod";
import { inngest } from "@/inngest/client";
import { INNGEST_EVENTS } from "@/inngest/events";
import { MAX_FILE_BYTES, UPLOAD_PART_BYTES } from "@/lib/constants";
import { env } from "@/lib/env";
import { r2Client, uploadToStorage } from "@/lib/integrations/storage";
import { getWorkspaceById } from "../workspace/workspace.service";
import { ApiError } from "@/server/utils/api-error";

const partSchema = z.object({
  uploadId: z.uuid(),
  size: z.coerce.number().int().gt(UPLOAD_PART_BYTES).max(MAX_FILE_BYTES),
  offset: z.coerce.number().int().nonnegative().multipleOf(UPLOAD_PART_BYTES),
});
const Bucket = env.R2_BUCKET_NAME;
const partCount = Math.ceil(MAX_FILE_BYTES / UPLOAD_PART_BYTES) - 1;

export async function removeParts(prefix: string) {
  if (!prefix.startsWith("upload-parts/"))
    throw new Error("Invalid upload prefix");
  const Objects = Array.from({ length: partCount }, (_, i) => ({
    Key: prefix + i,
  }));
  const result = await r2Client.send(
    new DeleteObjectsCommand({ Bucket, Delete: { Objects } }),
  );
  if (result.Errors?.length) throw new Error("Could not expire upload parts");
}

// Same-origin requests work with private buckets without changing CORS rules.
export async function receivePart(
  form: FormData,
  file: File,
  workspaceId: string,
  userId: string,
) {
  const part = partSchema.safeParse(Object.fromEntries(form));
  if (!part.success) throw ApiError.badRequest("Invalid upload");
  const { uploadId, size, offset } = part.data;
  if (file.size !== Math.min(size - offset, UPLOAD_PART_BYTES)) {
    throw ApiError.badRequest("Invalid part length");
  }
  await getWorkspaceById(workspaceId, userId);
  const prefix = ["upload-parts", userId, workspaceId, uploadId, ""].join("/");
  const index = offset / UPLOAD_PART_BYTES;
  if (offset + file.size < size) {
    await inngest.send({
      id: prefix,
      name: INNGEST_EVENTS.UPLOAD_STARTED,
      data: { prefix },
    });
    await uploadToStorage({
      key: prefix + index,
      body: Buffer.from(await file.arrayBuffer()),
      contentType: "application/octet-stream",
    });
    return null;
  }
  const parts = await Promise.all(
    Array.from({ length: index }, async (_, i) => {
      const response = await r2Client.send(
        new GetObjectCommand({ Bucket, Key: prefix + i }),
      );
      if (!response.Body || response.ContentLength !== UPLOAD_PART_BYTES) {
        throw ApiError.badRequest("Incomplete upload");
      }
      return response.Body.transformToByteArray();
    }),
  );
  return Buffer.concat(
    [...parts, new Uint8Array(await file.arrayBuffer())],
    size,
  );
}
