import "@/app/globals.css";
import { LegacyUiProviders } from "@/components/providers";

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <LegacyUiProviders>{children}</LegacyUiProviders>;
}
