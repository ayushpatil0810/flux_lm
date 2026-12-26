import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { auth } from "@/server/auth";
import { getWorkspaceSnapshot, INITIAL_MESSAGE_COUNT } from "@/server/modules/workspace/workspace.service";
import { queryKeys } from "@/lib/api/query-keys";
import { WorkspaceGate, WorkspaceRouteShell } from "@/components/flux/workspace/workspace-route-shell";
import { WorkspaceView } from "@/components/flux/workspace/workspace-view";
import { WorkspaceViewSkeleton } from "@/components/flux/workspace/workspace-view-skeleton";

export const metadata: Metadata = { title: "Workspace" };

type WorkspacePageProps = {
  params: Promise<{ workspaceId: string }>;
};

async function WorkspaceContent({ params }: WorkspacePageProps) {
  const { workspaceId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });
  const snapshot = session
    ? await getWorkspaceSnapshot(workspaceId, session.user.id)
    : null;
  const client = new QueryClient();

  if (snapshot) {
    const { sources, artifacts, conversations, ...workspace } = snapshot;
    const latest = conversations[0];
    client.setQueryData(queryKeys.workspaces.detail(workspaceId), workspace);
    client.setQueryData(queryKeys.sources.list(workspaceId), sources);
    client.setQueryData(queryKeys.artifacts.all(workspaceId), artifacts);
    const recent = latest?.messages.slice(0, INITIAL_MESSAGE_COUNT).reverse();
    const hasEarlier = latest && latest.messages.length > INITIAL_MESSAGE_COUNT;
    client.setQueryData(
      queryKeys.conversations.latest(workspaceId),
      latest ? { id: latest.id, preview: hasEarlier ? recent : undefined } : null,
    );
    if (latest && !hasEarlier) {
      client.setQueryData(queryKeys.conversations.messages(latest.id), recent);
    }
  }

  // Match the JSON API's ISO timestamps on both the server and client.
  const state = dehydrate(client, {
    serializeData: (data) => JSON.parse(JSON.stringify(data)),
  });
  return (
    <HydrationBoundary state={state}>
      <WorkspaceRouteShell>
        <WorkspaceGate>
          <WorkspaceView workspaceId={workspaceId} />
        </WorkspaceGate>
      </WorkspaceRouteShell>
    </HydrationBoundary>
  );
}

export default function WorkspaceIndexPage({ params }: WorkspacePageProps) {
  return (
    <Suspense fallback={<WorkspaceViewSkeleton />}>
      <WorkspaceContent params={params} />
    </Suspense>
  );
}
