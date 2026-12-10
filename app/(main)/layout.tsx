import "@/app/globals.css";
import { Suspense } from "react";
import { LegacyUiProviders } from "@/components/providers";
import { Shell } from "@/components/shell/shell";
import { ShellSkeleton } from "@/components/shell/shell-skeleton";
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LegacyUiProviders>
      <Suspense fallback={<ShellSkeleton />}>
        <Shell>{children}</Shell>
      </Suspense>
    </LegacyUiProviders>
  );
}
