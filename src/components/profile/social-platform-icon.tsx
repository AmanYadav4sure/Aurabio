import { Globe, Envelope as Mail } from "@phosphor-icons/react/ssr";
import {
  FaDiscord,
  FaFacebook,
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaPinterest,
  FaReddit,
  FaSpotify,
  FaTelegram,
  FaTiktok,
  FaTwitch,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import type { IconType } from "react-icons";

import type { SocialPlatform } from "@/lib/profile-document";

const brandIcons: Partial<Record<SocialPlatform, IconType>> = {
  x: FaXTwitter,
  instagram: FaInstagram,
  github: FaGithub,
  youtube: FaYoutube,
  tiktok: FaTiktok,
  twitch: FaTwitch,
  linkedin: FaLinkedin,
  discord: FaDiscord,
  spotify: FaSpotify,
  telegram: FaTelegram,
  reddit: FaReddit,
  facebook: FaFacebook,
  pinterest: FaPinterest,
};

export function SocialPlatformIcon({
  platform,
  className,
}: {
  platform: SocialPlatform;
  className?: string;
}) {
  if (platform === "website") return <Globe className={className} aria-hidden="true" />;
  if (platform === "email") return <Mail className={className} aria-hidden="true" />;
  const Icon = brandIcons[platform] ?? Globe;
  return <Icon className={className} aria-hidden="true" />;
}
