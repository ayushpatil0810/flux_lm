"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight01Icon } from "@/components/foundations/icons";

import { authClient } from "@/lib/auth-client";
import { ThemeToggle } from "@/components/application/theme/theme-toggle";
import { LinkButton } from "@/components/base/buttons/link-button";
import { Divider } from "@/components/base/divider/divider";
import { Input } from "@/components/base/input/input";
import { SocialButton } from "@/components/base/social-button/social-button";
import { FluxLogo } from "@/components/foundations/logo/flux-logo";
import {
  ExcelGlyph,
  PdfGlyph,
  WordGlyph,
  YouTubeGlyph,
} from "@/components/landing/source-stickers";

type AuthMode = "signin" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = React.useState<AuthMode>("signin");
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

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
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

  async function handleSocial(provider: "github" | "google") {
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
    <div className="grid min-h-dvh bg-background-full text-text-primary lg:grid-cols-12">
      {/* Left column: calm sign-in form */}
      <div className="flex flex-col justify-between px-6 py-6 sm:px-10 lg:col-span-6 lg:px-14 lg:py-8">
        <header className="flex items-center justify-between gap-4">
          <Link
            href="/"
            aria-label="Flux home"
            className="inline-flex items-center gap-2 rounded-xl text-text-primary transition-opacity hover:opacity-80 focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:outline-none"
          >
            <FluxLogo className="size-7 shrink-0" />
            <span className="font-display text-headline-semibold tracking-tight text-text-primary">
              Flux
            </span>
          </Link>

          <ThemeToggle collapsed className="size-9 rounded-full" />
        </header>

        <main className="mx-auto my-auto w-full max-w-[380px] py-10">
          <h1 className="font-display text-display-4-semibold tracking-[-0.025em] text-text-primary">
            {isSignUp ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-1.5 text-body-regular text-text-secondary">
            {isSignUp
              ? "Put everything you read in one calm workspace."
              : "Sign in to open your workspaces."}
          </p>

          <div className="mt-7 grid grid-cols-2 gap-2.5">
            <SocialButton
              brand="google"
              appearance="white"
              fullWidth
              disabled={isBusy}
              onClick={() => void handleSocial("google")}
            >
              {socialPending === "google" ? "Connecting…" : "Google"}
            </SocialButton>
            <SocialButton
              brand="github"
              appearance="white"
              fullWidth
              disabled={isBusy}
              onClick={() => void handleSocial("github")}
            >
              {socialPending === "github" ? "Connecting…" : "GitHub"}
            </SocialButton>
          </div>

          <Divider className="my-6">or continue with email</Divider>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {isSignUp ? (
              <Input
                name="name"
                label="Full name"
                placeholder="Your name"
                autoComplete="name"
                isRequired
                isDisabled={isBusy}
              />
            ) : null}

            <Input
              name="email"
              type="email"
              label="Email"
              placeholder="you@example.com"
              autoComplete="email"
              isRequired
              isDisabled={isBusy}
            />

            <Input
              name="password"
              type="password"
              label="Password"
              placeholder={
                isSignUp ? "At least 8 characters" : "Enter your password"
              }
              autoComplete={isSignUp ? "new-password" : "current-password"}
              minLength={8}
              hint={isSignUp ? "Must be at least 8 characters." : undefined}
              isRequired
              isDisabled={isBusy}
            />

            {error ? (
              <div
                role="alert"
                className="rounded-2xl border border-border-error-default bg-background-tertiary-error px-3.5 py-2.5 text-body-2-medium text-text-error-primary"
              >
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isBusy}
              className="group/pixel relative isolate mt-1 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-full bg-accent-600 px-5 text-body-medium font-medium text-text-white outline-none select-none shadow-[var(--shadow-button-primary)] ring-1 ring-button-primary-ring transition-[scale,box-shadow,opacity] duration-150 ease-out hover:shadow-[var(--shadow-button-primary-hover)] active:scale-[0.985] active:shadow-[var(--shadow-button-primary-active)] motion-reduce:transition-none motion-reduce:active:scale-100 focus-visible:ring-3 focus-visible:ring-accent-600/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background-full disabled:cursor-not-allowed disabled:opacity-60 disabled:active:scale-100 [text-shadow:0_1px_1px_color-mix(in_srgb,var(--color-accent-950)_35%,transparent)]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] bg-[linear-gradient(180deg,rgb(255_255_255/0.12),transparent_45%,color-mix(in_srgb,var(--color-accent-950)_18%,transparent))]"
              />
              <span>
                {isSubmitting
                  ? isSignUp
                    ? "Creating account…"
                    : "Signing in…"
                  : isSignUp
                    ? "Create account"
                    : "Sign in"}
              </span>
              {!isBusy ? (
                <ArrowRight01Icon
                  className="size-4 shrink-0 transition-transform duration-150 ease-out group-hover/pixel:translate-x-0.5 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover/pixel:-translate-x-0.5"
                  aria-hidden
                />
              ) : null}
            </button>
          </form>

          <p className="mt-6 text-center text-body-2-regular text-text-secondary">
            {isSignUp ? "Already have an account?" : "New to Flux?"}{" "}
            <LinkButton onClick={toggleMode} disabled={isBusy}>
              {isSignUp ? "Sign in" : "Create an account"}
            </LinkButton>
          </p>
        </main>

        <footer className="text-caption-1-regular text-text-tertiary">
          © 2026 Flux. Think deeper with everything you read.
        </footer>
      </div>

      {/* Right column: calm editorial product preview */}
      <aside className="hidden p-3 lg:col-span-6 lg:flex lg:p-4">
        <div className="relative isolate flex w-full flex-col justify-between overflow-hidden rounded-3xl bg-background-secondary-default p-10 ring-1 ring-separator-border xl:p-12">
          <svg
            aria-hidden="true"
            viewBox="0 0 640 760"
            fill="none"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 -z-10 size-full text-separator-border"
          >
            <circle cx="540" cy="120" r="180" stroke="currentColor" strokeWidth="1" />
            <circle cx="540" cy="120" r="280" stroke="currentColor" strokeWidth="1" strokeDasharray="5 8" />
            <circle cx="90" cy="670" r="170" stroke="currentColor" strokeWidth="1" />
            <circle cx="90" cy="670" r="260" stroke="currentColor" strokeWidth="1" strokeDasharray="5 8" />
          </svg>

          {/* Top source icons row */}
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="-rotate-6 drop-shadow-[0_6px_12px_rgb(0_0_0/0.14)]">
                <PdfGlyph className="size-8" />
              </div>
              <div className="rotate-3 drop-shadow-[0_6px_12px_rgb(0_0_0/0.14)]">
                <YouTubeGlyph className="h-6 w-9" />
              </div>
              <div className="-rotate-3 drop-shadow-[0_6px_12px_rgb(0_0_0/0.14)]">
                <WordGlyph className="size-8" />
              </div>
              <div className="rotate-6 drop-shadow-[0_6px_12px_rgb(0_0_0/0.14)]">
                <ExcelGlyph className="size-8" />
              </div>
            </div>
            <span className="font-mono text-caption-1-regular text-text-tertiary">
              PDFs · Videos · Docs · Sheets
            </span>
          </div>

          {/* Center workspace answer preview */}
          <div className="my-auto py-10">
            <div className="mx-auto max-w-md rounded-3xl border border-border-button-default bg-background-primary-default p-6 shadow-card">
              <div className="ms-auto max-w-[85%] rounded-2xl bg-accent-600 px-3.5 py-2.5 text-body-2-regular text-text-white shadow-xs">
                What helps afternoon focus without hurting bedtime?
              </div>

              <div className="mt-5 flex items-start gap-2.5">
                <FluxLogo className="mt-0.5 size-4.5 shrink-0" />
                <p className="text-body-2-regular leading-relaxed text-text-primary">
                  A 20-minute nap before 3 PM lifts memory by{" "}
                  <strong className="font-semibold">18%</strong>
                  <span className="mx-1 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-md bg-accent-600 px-1 align-middle font-mono text-caption-2-semibold text-text-white">
                    1
                  </span>
                  , while bright morning light keeps your body clock steady
                  <span className="mx-1 inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-md bg-background-tertiary-default px-1 align-middle font-mono text-caption-2-semibold text-text-primary">
                    2
                  </span>
                  .
                </p>
              </div>

              <div className="mt-5 border-t border-separator-border pt-4">
                <div className="flex items-center gap-2">
                  <PdfGlyph className="size-5 shrink-0" />
                  <span className="truncate text-caption-1-semibold text-text-primary">
                    Sleep_Study_2026.pdf
                  </span>
                  <span aria-hidden className="text-caption-1-regular text-text-tertiary">
                    ·
                  </span>
                  <span className="shrink-0 font-mono text-caption-2-regular text-text-tertiary">
                    Page 12
                  </span>
                </div>
                <p className="mt-2.5 border-s-2 border-accent-600 ps-3.5 text-caption-1-regular leading-relaxed text-text-secondary">
                  “Participants taking a 20-minute nap improved recall scores by
                  18% without delaying nighttime sleep.”
                </p>
              </div>
            </div>
          </div>

          {/* Bottom editorial lockup */}
          <div>
            <h2 className="font-display text-title-1-semibold tracking-[-0.02em] text-text-primary">
              Think deeper with everything you read.
            </h2>
            <p className="mt-2 max-w-md text-body-regular text-text-secondary">
              Ask questions in plain English, jump straight to the exact page or
              video moment, and build study tools beside your chat.
            </p>
          </div>
        </div>
      </aside>
    </div>
  );
}
