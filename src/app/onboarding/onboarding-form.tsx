"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { Check, CircleNotch as Loader2 } from "@phosphor-icons/react/ssr";

import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AVATAR_OPTIONS,
  STEP_LABELS,
  STEP_ORDER,
  type OnboardingStep,
} from "@/lib/onboarding";
import {
  CATEGORIES,
  CATEGORY_LABELS,
  THEMES,
  THEME_LABELS,
  USERNAME_MAX_LENGTH,
  validateUsername,
} from "@/lib/username";
import { profileHost } from "@/lib/urls";
import { templateOnboardingHref } from "@/lib/template-intent";
import type { TemplatePreset } from "@/lib/profile-document";
import { cn } from "@/lib/utils";

import { checkUsernameAvailability, saveOnboardingStep } from "./actions";
import { initialOnboardingState } from "./state";

type Values = {
  username: string;
  displayName: string;
  category: string;
  theme: string;
  avatarUrl: string;
  bio: string;
};

export function OnboardingForm({
  step,
  template,
  initialValues,
}: {
  step: OnboardingStep;
  template?: TemplatePreset;
  initialValues: Values;
}) {
  const [state, formAction, pending] = useActionState(
    saveOnboardingStep,
    initialOnboardingState,
  );
  const [values, setValues] = useState<Values>(initialValues);
  useEffect(() => {
    if (initialValues.username) return;
    let requested: string | null;
    try {
      requested = sessionStorage.getItem("aurabio:requested-handle");
      if (requested) sessionStorage.removeItem("aurabio:requested-handle");
    } catch {
      return; // A blocked storage API should not stop manual onboarding.
    }
    if (requested && !validateUsername(requested)) {
      const timer = window.setTimeout(() => setValues((current) => ({ ...current, username: requested })), 0);
      return () => window.clearTimeout(timer);
    }
  }, [initialValues.username]);
  const [usernameCheck, setUsernameCheck] = useState<{
    checking: boolean;
    available: boolean | null;
    message: string | null;
  }>({ checking: false, available: null, message: null });

  const stepIndex = STEP_ORDER.indexOf(step);
  const previousStep = stepIndex > 0 ? STEP_ORDER[stepIndex - 1] : null;

  const update = <K extends keyof Values>(key: K, value: Values[K]) =>
    setValues((current) => ({ ...current, [key]: value }));

  const checkUsername = async () => {
    if (!values.username.trim()) return;
    setUsernameCheck({ checking: true, available: null, message: null });
    const result = await checkUsernameAvailability(values.username);
    setUsernameCheck({
      checking: false,
      available: result.available,
      message: result.message,
    });
  };

  const fieldError = (field: string) => state.fieldErrors?.[field];

  return (
    <div className="w-full max-w-xl rounded-2xl border border-border bg-background p-6 shadow-sm sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <p className="font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
          Step {stepIndex + 1} of {STEP_ORDER.length}
        </p>
        <p className="text-sm text-muted-foreground">{STEP_LABELS[step]}</p>
      </div>

      <ol className="mt-4 flex gap-1.5" aria-label="Onboarding progress">
        {STEP_ORDER.map((name, index) => (
          <li
            key={name}
            aria-current={index === stepIndex ? "step" : undefined}
            className={cn(
              "h-1 flex-1 rounded-full",
              index <= stepIndex ? "bg-foreground" : "bg-border",
            )}
          />
        ))}
      </ol>

      <form action={formAction} className="mt-7 flex flex-col gap-6">
        <input type="hidden" name="step" value={step} />
        {template && <input type="hidden" name="template" value={template} />}

        {step === "identity" ? (
          <>
            <div className="flex flex-col gap-2">
              <Label htmlFor="username">Username</Label>
              <div className="flex items-center rounded-xl border border-input bg-foreground/[0.03] pr-3 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/25">
                <span className="pl-3.5 font-mono text-sm text-muted-foreground">
                  {profileHost}/
                </span>
                <Input
                  id="username"
                  name="username"
                  value={values.username}
                  onChange={(event) =>
                    update("username", event.target.value.toLowerCase())
                  }
                  onBlur={checkUsername}
                  autoComplete="username"
                  maxLength={USERNAME_MAX_LENGTH}
                  placeholder="yourname"
                  aria-invalid={Boolean(fieldError("username"))}
                  className="border-0 bg-transparent pl-0 shadow-none focus-visible:ring-0"
                />
              </div>
              {fieldError("username") ? (
                <p className="text-sm text-destructive">
                  {fieldError("username")}
                </p>
              ) : usernameCheck.checking ? (
                <p className="text-xs text-muted-foreground">
                  Checking availability...
                </p>
              ) : usernameCheck.message ? (
                <p className="text-sm text-destructive">
                  {usernameCheck.message}
                </p>
              ) : usernameCheck.available ? (
                <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Check aria-hidden="true" className="size-3.5" />
                  {values.username} is available
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">
                  3 to {USERNAME_MAX_LENGTH} characters. Letters, numbers,
                  hyphens and underscores. This becomes your public address.
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="displayName">Display name</Label>
              <Input
                id="displayName"
                name="displayName"
                value={values.displayName}
                onChange={(event) => update("displayName", event.target.value)}
                autoComplete="name"
                maxLength={60}
                placeholder="How your name appears"
                aria-invalid={Boolean(fieldError("displayName"))}
              />
              {fieldError("displayName") ? (
                <p className="text-sm text-destructive">
                  {fieldError("displayName")}
                </p>
              ) : null}
            </div>
          </>
        ) : null}

        {step === "category" ? (
          <>
            <div className="flex flex-col gap-3">
              <p className="text-sm font-medium">What do you make?</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {CATEGORIES.map((category) => {
                  const active = values.category === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      aria-pressed={active}
                      onClick={() => update("category", category)}
                      className={cn(
                        "min-h-11 rounded-lg border px-3 text-sm transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        active
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                      )}
                    >
                      {CATEGORY_LABELS[category]}
                    </button>
                  );
                })}
              </div>
              <input type="hidden" name="category" value={values.category} />
              {fieldError("category") ? (
                <p className="text-sm text-destructive">
                  {fieldError("category")}
                </p>
              ) : null}
            </div>

            <div className="flex flex-col gap-3">
              <p className="text-sm font-medium">Starter theme</p>
              <div className="grid grid-cols-3 gap-2">
                {THEMES.map((theme) => {
                  const active = values.theme === theme;
                  return (
                    <button
                      key={theme}
                      type="button"
                      aria-pressed={active}
                      onClick={() => update("theme", theme)}
                      className={cn(
                        "flex min-h-20 flex-col justify-between rounded-lg border p-3 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        active
                          ? "border-foreground bg-surface"
                          : "border-border bg-background hover:border-foreground/30",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-8 w-full rounded-md border border-border",
                          theme === "noir" && "bg-neutral-900",
                          theme === "paper" && "bg-neutral-100",
                          theme === "slate" && "bg-neutral-500",
                        )}
                      />
                      <span className="mt-2 text-sm">{THEME_LABELS[theme]}</span>
                    </button>
                  );
                })}
              </div>
              <input type="hidden" name="theme" value={values.theme} />
            </div>
          </>
        ) : null}

        {step === "finish" ? (
          <>
            <div className="flex flex-col gap-3">
              <p className="text-sm font-medium">Choose a portrait</p>
              <div className="grid grid-cols-4 gap-3">
                {AVATAR_OPTIONS.map((option) => {
                  const active = values.avatarUrl === option.url;
                  return (
                    <button
                      key={option.url}
                      type="button"
                      aria-pressed={active}
                      aria-label={option.label}
                      onClick={() => update("avatarUrl", option.url)}
                      className={cn(
                        "relative overflow-hidden rounded-xl border-2 transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                        active ? "border-foreground" : "border-transparent",
                      )}
                    >
                      <img
                        src={option.url}
                        alt=""
                        width={96}
                        height={96}
                        className="aspect-square w-full object-cover"
                      />
                      {active ? (
                        <span className="absolute right-1 bottom-1 flex size-5 items-center justify-center rounded-full bg-foreground text-background">
                          <Check aria-hidden="true" className="size-3" />
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
              <input type="hidden" name="avatarUrl" value={values.avatarUrl} />
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="bio">Short bio</Label>
                <span className="font-mono text-[10px] text-muted-foreground">
                  {values.bio.length}/280
                </span>
              </div>
              <Textarea
                id="bio"
                name="bio"
                value={values.bio}
                onChange={(event) => update("bio", event.target.value)}
                rows={4}
                maxLength={280}
                placeholder="One or two lines about what you make."
                aria-invalid={Boolean(fieldError("bio"))}
              />
              {fieldError("bio") ? (
                <p className="text-sm text-destructive">{fieldError("bio")}</p>
              ) : null}
            </div>
          </>
        ) : null}

        {state.status === "error" && state.message ? (
          <p role="alert" className="text-sm text-destructive">
            {state.message}
          </p>
        ) : null}

        <div className="flex items-center justify-between gap-3">
          {previousStep ? (
            <Link
              href={templateOnboardingHref(template, previousStep)}
              className={cn(buttonVariants({ variant: "ghost" }))}
            >
              Back
            </Link>
          ) : (
            <span />
          )}
          <Button type="submit" disabled={pending}>
            {pending ? (
              <Loader2 aria-hidden="true" className="animate-spin" />
            ) : null}
            {step === "finish" ? "Finish setup" : "Save and continue"}
          </Button>
        </div>
      </form>
    </div>
  );
}
