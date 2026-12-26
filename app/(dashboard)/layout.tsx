import "@/styles/globals.css";
import { Suspense } from "react";
import { BoardUiProviders } from "@/components/providers";
import { DashboardShell } from "@/components/flux/shell/dashboard-shell";
import DashboardLoading from "./dashboard/loading";

export default function DashboardGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <BoardUiProviders>
      <DashboardShell>
        <Suspense fallback={<DashboardLoading />}>{children}</Suspense>
      </DashboardShell>
    </BoardUiProviders>
  );
}
