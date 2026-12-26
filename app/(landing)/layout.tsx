import "@/styles/globals.css";
import { BoardUiProviders } from "@/components/providers";

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <BoardUiProviders>{children}</BoardUiProviders>;
}
