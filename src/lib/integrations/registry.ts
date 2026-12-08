/**
 * Integration catalogue for prompts 24-25.
 *
 * Each provider declares what the platform can honestly show: the capabilities
 * its public API supports, how it authenticates, and whether this deployment
 * has OAuth credentials. Nothing here invents follower counts or analytics a
 * provider does not expose. A provider without configured OAuth stays visible
 * but cannot be connected; manual social links remain the fallback.
 */

export const INTEGRATION_CAPABILITIES = [
  "profile",
  "repositories",
  "followers",
  "now-playing",
  "streams",
  "videos",
  "presence",
] as const;

export type IntegrationCapability = (typeof INTEGRATION_CAPABILITIES)[number];

export type IntegrationProvider = {
  id: string;
  name: string;
  description: string;
  capabilities: IntegrationCapability[];
  auth: "oauth" | "username";
  oauthConfigured: boolean;
  notes: string;
};

export const INTEGRATION_PROVIDERS: IntegrationProvider[] = [
  {
    id: "github",
    name: "GitHub",
    description:
      "Show public repositories, stars and primary languages on your page.",
    capabilities: ["profile", "repositories"],
    auth: "username",
    oauthConfigured: Boolean(
      process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET,
    ),
    notes:
      "Works today with a public username. A full OAuth connection adds private contribution data once credentials are configured.",
  },
  {
    id: "spotify",
    name: "Spotify",
    description: "Display the track or release you are currently playing.",
    capabilities: ["now-playing", "profile"],
    auth: "oauth",
    oauthConfigured: Boolean(
      process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET,
    ),
    notes:
      "Spotify requires OAuth with the user-modify-read scopes. Not configured on this deployment.",
  },
  {
    id: "discord",
    name: "Discord",
    description: "Show presence on the profile through the Lanyard-style API.",
    capabilities: ["presence", "profile"],
    auth: "oauth",
    oauthConfigured: false,
    notes:
      "Discord presence needs a bot or a presence service. Not implemented; no presence data is fabricated.",
  },
  {
    id: "twitch",
    name: "Twitch",
    description: "Show live status and the latest streams.",
    capabilities: ["streams", "profile", "followers"],
    auth: "oauth",
    oauthConfigured: Boolean(
      process.env.TWITCH_CLIENT_ID && process.env.TWITCH_CLIENT_SECRET,
    ),
    notes: "Requires a Twitch application with the Helix API. Not configured.",
  },
  {
    id: "youtube",
    name: "YouTube",
    description: "Show the channel and recent uploads.",
    capabilities: ["videos", "profile"],
    auth: "oauth",
    oauthConfigured: Boolean(process.env.GOOGLE_CLIENT_ID),
    notes:
      "Requires a Google Cloud project with the YouTube Data API enabled. Not configured.",
  },
  {
    id: "instagram",
    name: "Instagram",
    description: "Link your Instagram profile.",
    capabilities: ["profile"],
    auth: "oauth",
    oauthConfigured: false,
    notes:
      "Instagram's public API no longer exposes follower counts or media to third parties. Only a manual link is offered.",
  },
];

export function getIntegrationProvider(id: string): IntegrationProvider | null {
  return INTEGRATION_PROVIDERS.find((provider) => provider.id === id) ?? null;
}
