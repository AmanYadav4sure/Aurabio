/**
 * Structured data and absolute asset URLs for public pages (prompt 42).
 * Import-free so the JSON-LD escaping can be unit-tested.
 */

export function absoluteAssetUrl(
  image: string | null | undefined,
  baseUrl: string,
): string | undefined {
  const trimmed = (image ?? "").trim();
  if (!trimmed) return undefined;
  try {
    return new URL(trimmed, baseUrl).toString();
  } catch {
    return undefined;
  }
}

export type ProfileSeoInput = {
  name: string;
  username: string;
  url: string;
  description?: string;
  image?: string;
  category?: string;
};

export function profileJsonLd(
  input: ProfileSeoInput,
): Record<string, unknown> | null {
  const name = input.name.trim();
  const username = input.username.trim();
  if (!name || !username) return null;

  const person: Record<string, unknown> = {
    "@type": "Person",
    name,
    alternateName: `@${username}`,
    url: input.url,
    identifier: username,
  };

  if (input.description) person.description = input.description;
  if (input.image) person.image = input.image;
  if (input.category) person.jobTitle = input.category;

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: input.url,
    mainEntity: person,
  };
}

/**
 * JSON-LD is injected as text, so escape the characters that could close the
 * script element or start an HTML entity. User-provided profile text must not
 * be able to break out of the block.
 */
export function serializeJsonLd(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}
