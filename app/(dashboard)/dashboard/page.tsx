import { headers } from "next/headers";
import type { Metadata } from "next";
import { auth } from "@/server/auth";
import { getUserWorkspaces } from "@/server/modules/workspace/workspace.service";
import type { Workspace } from "@/lib/api";
import { DashboardClient } from "./dashboard-client";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session?.user) {
    return null;
  }

  const rawWorkspaces = await getUserWorkspaces(session.user.id);

  const workspaces: Workspace[] = rawWorkspaces.map((ws) => ({
    ...ws,
    createdAt: ws.createdAt.toISOString(),
    updatedAt: ws.updatedAt.toISOString(),
  }));

  return (
    <DashboardClient
      initialWorkspaces={workspaces}
      firstName={session.user.name.trim().split(/\s+/)[0]}
    />
  );
}
