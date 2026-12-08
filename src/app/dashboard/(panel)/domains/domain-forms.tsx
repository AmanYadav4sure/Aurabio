"use client";

import { useActionState } from "react";

import { DarkButton, DarkInput } from "@/components/dashboard/form-controls";
import {
  addDomainAction,
  verifyDomainAction,
  type DomainActionState,
} from "./actions";

const initial: DomainActionState = { ok: false, message: "" };

export function AddDomainForm() {
  const [state, action, pending] = useActionState(addDomainAction, initial);

  return (
    <form action={action} className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <DarkInput
          name="hostname"
          placeholder="yourname.com"
          aria-label="Custom domain"
          autoComplete="off"
          spellCheck={false}
          required
          className="h-10"
        />
        <DarkButton type="submit" variant="primary" disabled={pending} className="shrink-0">
          {pending ? "Adding…" : "Add domain"}
        </DarkButton>
      </div>
      {state.message ? (
        <p className={`text-xs ${state.ok ? "text-emerald-200" : "text-red-300"}`}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}

export function VerifyDomainButton({ hostname }: { hostname: string }) {
  const [state, action, pending] = useActionState(verifyDomainAction, initial);

  return (
    <form action={action} className="space-y-1">
      <input type="hidden" name="hostname" value={hostname} />
      <DarkButton type="submit" disabled={pending} className="h-8">
        {pending ? "Checking DNS…" : "Verify DNS"}
      </DarkButton>
      {state.message ? (
        <p className={`max-w-md text-[11px] leading-relaxed ${state.ok ? "text-emerald-200" : "text-white/50"}`}>
          {state.message}
        </p>
      ) : null}
    </form>
  );
}
