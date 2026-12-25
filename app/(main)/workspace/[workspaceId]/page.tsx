import { Suspense } from "react";
import type { Metadata } from "next";
import { WorkspaceGate } from "@/components/flux/workspace/workspace-route-shell";
import { WorkspaceView } from "@/components/flux/workspace/workspace-view";
import { WorkspaceViewSkeleton } from "@/components/flux/workspace/workspace-view-skeleton";

export const metadata: Metadata = { title: "Workspace" };

type WorkspacePageProps = {
  params: Promise<{ workspaceId: string }>;
};

async function WorkspaceContent({ params }: WorkspacePageProps) {
  const { workspaceId } = await params;
  return (
    <WorkspaceGate>
      <WorkspaceView workspaceId={workspaceId} />
    </WorkspaceGate>
  );
}

export default function WorkspaceIndexPage({ params }: WorkspacePageProps) {
  return (
    <Suspense fallback={<WorkspaceViewSkeleton />}>
      <WorkspaceContent params={params} />
    </Suspense>
  );
}
