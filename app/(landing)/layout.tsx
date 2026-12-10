import "@/app/globals.css";
import { LegacyUiProviders } from "@/components/providers";

export default function LandingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <LegacyUiProviders>{children}</LegacyUiProviders>;
}
