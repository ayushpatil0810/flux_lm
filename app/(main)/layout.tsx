import "@/styles/globals.css";
import { Suspense } from "react";
import { BoardUiProviders, LegacyUiProviders } from "@/components/providers";
import { WorkspaceRouteShell } from "@/components/flux/workspace/workspace-route-shell";
import { WorkspaceViewSkeleton } from "@/components/flux/workspace/workspace-view-skeleton";

export default function WorkspaceGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <BoardUiProviders>
      <LegacyUiProviders>
        <Suspense fallback={<WorkspaceViewSkeleton />}>
          <WorkspaceRouteShell>{children}</WorkspaceRouteShell>
        </Suspense>
      </LegacyUiProviders>
    </BoardUiProviders>
  );
}
