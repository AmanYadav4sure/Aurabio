"use client";

import { useActionState } from "react";

import { DarkButton, DarkInput } from "@/components/dashboard/form-controls";
import { connectGithub, type IntegrationActionState } from "./actions";

export function GithubConnectForm({ username }: { username: string }) {
  const [state, formAction, pending] = useActionState<IntegrationActionState, FormData>(
    connectGithub,
    null,
  );

  return (
    <form action={formAction} className="mt-3 flex flex-col gap-2 sm:flex-row">
      <DarkInput
        name="username"
        defaultValue={username}
        placeholder="octocat"
        aria-label="GitHub username"
        autoComplete="off"
        spellCheck={false}
        className="h-9"
      />
      <DarkButton type="submit" disabled={pending} className="shrink-0">
        {pending ? "Checking…" : username ? "Update" : "Connect"}
      </DarkButton>
      {state && "error" in state ? (
        <p className="text-[11px] text-red-300 sm:self-center">{state.error}</p>
      ) : null}
      {state && "success" in state ? (
        <p className="text-[11px] text-emerald-300 sm:self-center">{state.success}</p>
      ) : null}
    </form>
  );
}
