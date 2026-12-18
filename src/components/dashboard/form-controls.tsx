"use client";

import { useId, type ComponentProps, type ReactNode } from "react";

import { cn } from "@/lib/utils";

const inputBase =
  "w-full rounded-lg border border-white/25 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder:text-white/55 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-300 disabled:opacity-50";

export function DarkInput({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(inputBase, "h-10", className)} {...props} />;
}

export function DarkTextarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(inputBase, "min-h-24 resize-y leading-relaxed", className)}
      {...props}
    />
  );
}

export function DarkSelect({
  className,
  children,
  ...props
}: ComponentProps<"select">) {
  return (
    <select
      className={cn(inputBase, "h-10 appearance-none pr-8", className)}
      {...props}
    >
      {children}
    </select>
  );
}

export function FieldShell({
  label,
  hint,
  error,
  children,
  htmlFor,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  htmlFor?: string;
}) {
  return (
    <div data-dashboard-control className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-sm font-medium text-white/80"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p id={htmlFor ? `${htmlFor}-help` : undefined} className="text-xs text-red-300" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={htmlFor ? `${htmlFor}-help` : undefined} className="text-xs leading-relaxed text-white/65">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextField({
  label,
  hint,
  error,
  value,
  onChange,
  ...props
}: {
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
} & Omit<ComponentProps<"input">, "value" | "onChange">) {
  const id = useId();

  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id}>
      <DarkInput
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? `${id}-help` : undefined}
        {...props}
      />
    </FieldShell>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  value,
  onChange,
  ...props
}: {
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange: (value: string) => void;
} & Omit<ComponentProps<"textarea">, "value" | "onChange">) {
  const id = useId();

  return (
    <FieldShell label={label} hint={hint} error={error} htmlFor={id}>
      <DarkTextarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={hint || error ? `${id}-help` : undefined}
        {...props}
      />
    </FieldShell>
  );
}

export function SelectField({
  label,
  hint,
  value,
  onChange,
  options,
}: {
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  const id = useId();

  return (
    <FieldShell label={label} hint={hint} htmlFor={id}>
      <DarkSelect
        id={id}
        aria-describedby={hint ? `${id}-help` : undefined}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value} className="bg-[#111113]">
            {option.label}
          </option>
        ))}
      </DarkSelect>
    </FieldShell>
  );
}

export function ToggleField({
  label,
  hint,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div data-dashboard-control className="flex items-start justify-between gap-4 rounded-lg border border-white/8 bg-white/[0.025] px-3 py-2.5">
      <div className="min-w-0">
        <p className="text-sm text-white/85">{label}</p>
        {hint ? (
          <p className="mt-0.5 text-[11px] leading-relaxed text-white/38">{hint}</p>
        ) : null}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-50",
          checked ? "bg-white" : "bg-white/18",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 left-0.5 size-4 rounded-full transition-transform",
            checked ? "translate-x-4 bg-[#0a0a0b]" : "bg-white",
          )}
        />
      </button>
    </div>
  );
}

export function DarkButton({
  children,
  variant = "secondary",
  className,
  ...props
}: ComponentProps<"button"> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  return (
    <button
      type="button"
      className={cn(
        "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-45",
        variant === "primary" && "bg-white text-black hover:bg-white/90",
        variant === "secondary" &&
          "border border-white/12 bg-white/[0.05] text-white/85 hover:border-white/25 hover:bg-white/[0.08]",
        variant === "ghost" && "text-white/55 hover:bg-white/[0.06] hover:text-white",
        variant === "danger" &&
          "border border-red-400/25 bg-red-400/10 text-red-200 hover:bg-red-400/15",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
