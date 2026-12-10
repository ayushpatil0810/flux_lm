"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { RiArrowLeftLine, RiFolderForbidLine } from "@remixicon/react";

import { ApiClientError, getErrorMessage } from "@/lib/api";
import { useWorkspace } from "@/hooks/use-workspaces";
import { Button } from "@/components/base/buttons/button";
import { EmptyState, ErrorState } from "@/components/flux/shared/state-cards";
import { WorkspaceViewSkeleton } from "@/components/flux/workspace/workspace-view-skeleton";
import {
  WorkspaceContext,
  useWorkspaceContext,
} from "@/components/flux/workspace/workspace-context";
import { WorkspacePanelProvider } from "@/components/flux/workspace/workspace-panel-context";

function WorkspaceGate({ children }: { children: React.ReactNode }) {
  const { data: workspace, isPending, error, refetch } = useWorkspaceContext();

  React.useEffect(() => {
    if (workspace?.title) {
      document.title = `${workspace.title} | Flux`;
    } else if (error) {
      document.title = "Workspace Not Found | Flux";
    }
  }, [workspace?.title, error]);

  if (isPending) {
    return <WorkspaceViewSkeleton />;
  }

  if (error || !workspace) {
    const notFound = error instanceof ApiClientError && error.isNotFound;

    return (
      <div className="flex min-h-dvh w-full items-center justify-center bg-background-full p-6">
        <div className="w-full max-w-md">
          {notFound ? (
            <EmptyState
              icon={RiFolderForbidLine}
              title="Workspace not found"
              description="It may have been deleted, or the link is wrong."
              action={
                <Link href="/dashboard">
                  <Button leadingIcon={RiArrowLeftLine}>
                    Back to workspaces
                  </Button>
                </Link>
              }
            />
          ) : (
            <ErrorState
              title="Could not load this workspace"
              message={getErrorMessage(error)}
              onRetry={() => refetch()}
            />
          )}
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

export function WorkspaceRouteShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const params = useParams();
  const workspaceId = params.workspaceId as string | undefined;
  const workspaceQuery = useWorkspace(workspaceId);

  return (
    <WorkspaceContext.Provider value={workspaceQuery}>
      <WorkspacePanelProvider>
        <div className="flex h-dvh w-full flex-col overflow-hidden bg-background-full">
          <WorkspaceGate>{children}</WorkspaceGate>
        </div>
      </WorkspacePanelProvider>
    </WorkspaceContext.Provider>
  );
}
