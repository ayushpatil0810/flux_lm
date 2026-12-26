"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { authClient } from "@/lib/auth-client";
import { AuthCard, type AuthMode } from "@/components/application/auth/auth-card";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { Button } from "@/components/base/buttons/button";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = React.useState<Exclude<AuthMode, "verify">>("signin");
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [socialPending, setSocialPending] = React.useState<
    "github" | "google" | null
  >(null);

  const isSignUp = mode === "signup";
  const isBusy = isSubmitting || socialPending !== null;

  function toggleMode() {
    setMode(isSignUp ? "signin" : "signup");
    setError(null);
  }

  async function handleSubmit(formData: FormData) {
    setError(null);
    setIsSubmitting(true);

    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");

    const result = isSignUp
      ? await authClient.signUp.email({ email, password, name })
      : await authClient.signIn.email({ email, password });

    if (result.error) {
      setError(
        result.error.message ??
          (isSignUp
            ? "Could not create your account."
            : "Could not sign you in."),
      );
      setIsSubmitting(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  async function handleSocial(provider: string) {
    if (provider !== "github" && provider !== "google") return;
    setError(null);
    setSocialPending(provider);
    const { error: socialError } = await authClient.signIn.social({
      provider,
      callbackURL: "/dashboard",
    });
    if (socialError) {
      setError(
        socialError.message ??
          `Could not continue with ${provider === "github" ? "GitHub" : "Google"}.`,
      );
      setSocialPending(null);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background-full">
      <header className="flex w-full items-center justify-between px-4 py-4 sm:px-6">
        <Link
          href="/"
          aria-label="Back to home"
          className="inline-flex items-center gap-2 rounded-2lg px-2 py-1 text-text-primary transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring"
        >
          <FluxLogo className="size-6" />
          <span className="text-headline-semibold text-text-primary">Flux</span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle appearance="segmented" size="small" />
          <Button
            variant="secondary"
            size="small"
            onClick={toggleMode}
            disabled={isBusy}
          >
            {isSignUp ? "Sign in" : "Sign up"}
          </Button>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <AuthCard
          mode={mode}
          centered
          layout="stacked"
          providers={["google", "github"]}
          logo={<FluxLogo className="size-10" />}
          title={isSignUp ? "Create your account" : "Welcome back"}
          description={
            isSignUp
              ? "Organize your research and understand anything."
              : "Sign in to continue to your workspaces."
          }
          showRememberMe={false}
          showForgotPassword={false}
          isBusy={isBusy}
          pendingProvider={socialPending}
          submitLabel={
            isSubmitting
              ? isSignUp
                ? "Creating account…"
                : "Signing in…"
              : isSignUp
                ? "Create account"
                : "Sign in"
          }
          nameProps={{ autoComplete: "name", isDisabled: isBusy }}
          emailProps={{ isDisabled: isBusy }}
          passwordProps={{
            minLength: 8,
            hint: isSignUp ? "Must be at least 8 characters." : undefined,
            isDisabled: isBusy,
          }}
          status={
            error ? (
              <div
                role="alert"
                className="mt-3 rounded-2xl border border-border-error-default bg-background-tertiary-error px-3 py-2 text-body-2-medium text-text-error-primary"
              >
                {error}
              </div>
            ) : null
          }
          onSubmit={(data) => void handleSubmit(data)}
          onProvider={(provider) => void handleSocial(provider)}
          onSwitch={toggleMode}
          footnote="© 2026 Flux. Your AI-Powered Research Partner."
        />
      </main>
    </div>
  );
}
