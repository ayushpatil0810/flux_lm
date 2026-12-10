"use client";

import { QueryProvider } from "./query-provider";
import { ThemeProvider } from "./theme-provider";
import { Toaster as LegacyToaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import { Toaster } from "@/components/base/toast/toast";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <QueryProvider>{children}</QueryProvider>
    </ThemeProvider>
  );
}

export function LegacyUiProviders({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider>
      {children}
      <LegacyToaster />
    </TooltipProvider>
  );
}

export function BoardUiProviders({ children }: { children: React.ReactNode }) {
  return (
    <DirectionProvider locale="en-US">
      {children}
      <Toaster />
    </DirectionProvider>
  );
}

