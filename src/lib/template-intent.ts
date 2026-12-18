import { TEMPLATE_PRESETS, type TemplatePreset } from "./profile-document";

export function templateFromRequest(value: unknown) {
  return TEMPLATE_PRESETS.find((id) => id === value);
}

export function templateOnboardingHref(template: TemplatePreset | undefined, step?: string) {
  const params = new URLSearchParams();
  if (step) params.set("step", step);
  if (template) params.set("template", template);
  return params.size ? `/onboarding?${params}` : "/onboarding";
}

export function templateEditorHref(template: TemplatePreset | undefined) {
  return template ? `/dashboard/templates?use=${template}` : "/dashboard";
}

export function templateReturnPath(value: string | null) {
  if (!value) return undefined;
  try {
    const url = new URL(value, "https://aurabio.app");
    if (url.pathname === "/dashboard/templates") {
      const template = templateFromRequest(url.searchParams.get("use"));
      if (template) return templateEditorHref(template);
    }
    if (url.pathname === "/onboarding") {
      const template = templateFromRequest(url.searchParams.get("template"));
      if (template) return templateOnboardingHref(template);
    }
  } catch {
    return undefined;
  }
}

/** Account creation always enters onboarding, even when Clerk receives a
 * dashboard redirect_url from a template or a protected route. */
export function signUpOnboardingPath(value: string | null) {
  if (!value) return "/onboarding";
  try {
    const url = new URL(value, "https://aurabio.app");
    const template = url.pathname === "/dashboard/templates"
      ? templateFromRequest(url.searchParams.get("use"))
      : url.pathname === "/onboarding"
        ? templateFromRequest(url.searchParams.get("template"))
        : undefined;
    return templateOnboardingHref(template);
  } catch {
    return "/onboarding";
  }
}
