import { exampleProfiles } from "@/config/profiles";

export const featureDemoProfile = exampleProfiles[0];
export const featureDemoTrack = {
  ...featureDemoProfile.track,
  url: "/audio/midnight-protocol-demo.mp3",
};

export const featureDemoSocials = [
  { platform: "instagram", name: "Instagram", handle: "@lunareyes" },
  { platform: "spotify", name: "Spotify", handle: "Luna Reyes" },
  { platform: "youtube", name: "YouTube", handle: "Luna Reyes" },
  { platform: "x", name: "X", handle: "@luna" },
] as const;
