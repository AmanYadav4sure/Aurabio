export type ExampleProfile = {
  handle: string;
  name: string;
  initials: string;
  role: string;
  location: string;
  category: string;
  tags: string[];
  bio: string;
  track: { title: string; artist: string };
  links: { label: string; meta: string }[];
  accent: {
    text: string;
    dot: string;
    soft: string;
    cover: string;
    ring: string;
  };
};

/**
 * Example content for marketing surfaces. These people are fictional and the
 * handles resolve nowhere until public profiles ship.
 */
export const exampleProfiles: ExampleProfile[] = [
  {
    handle: "luna",
    name: "Luna Reyes",
    initials: "LR",
    role: "Producer & visual artist",
    location: "Lisbon, PT",
    category: "Music",
    tags: ["Music", "Live sets", "Mixing"],
    bio: "Making midnight music for daylight people. New EP out now.",
    track: { title: "Midnight Protocol", artist: "Luna Reyes" },
    links: [
      { label: "Nightdrive: new EP", meta: "Listen" },
      { label: "Tour dates", meta: "2026" },
      { label: "Studio diary", meta: "Read" },
    ],
    accent: {
      text: "text-white/90",
      dot: "bg-white/80",
      soft: "bg-white/10",
      cover: "from-white/25 via-white/[0.07] to-transparent",
      ring: "border-white/25",
    },
  },
  {
    handle: "kai",
    name: "Kai Nakamura",
    initials: "KN",
    role: "Photographer",
    location: "Tokyo, JP",
    category: "Photography",
    tags: ["Night work", "Prints", "Commissions"],
    bio: "Night photographs of Tokyo, printed on cotton rag. Commissions open.",
    track: { title: "Tokyo, 4:12 AM", artist: "Field notes" },
    links: [
      { label: "Selected frames", meta: "Gallery" },
      { label: "Print shop", meta: "Shop" },
      { label: "Book a shoot", meta: "Contact" },
    ],
    accent: {
      text: "text-white/85",
      dot: "bg-white/70",
      soft: "bg-white/[0.08]",
      cover: "from-white/[0.16] via-white/[0.04] to-black/25",
      ring: "border-white/20",
    },
  },
  {
    handle: "imani",
    name: "Imani Cole",
    initials: "IC",
    role: "Developer advocate",
    location: "Toronto, CA",
    category: "Development",
    tags: ["Writing", "Open source", "Speaking"],
    bio: "Writes about the boring parts of shipping software. Maintains three small tools.",
    track: { title: "Lo-fi for shipping", artist: "Focus queue" },
    links: [
      { label: "Latest article", meta: "Read" },
      { label: "Open source", meta: "Code" },
      { label: "Speaking", meta: "Book" },
    ],
    accent: {
      text: "text-white/90",
      dot: "bg-white/80",
      soft: "bg-white/10",
      cover: "from-white/20 via-white/[0.03] to-transparent",
      ring: "border-white/20",
    },
  },
  {
    handle: "sofia",
    name: "Sofia Marchetti",
    initials: "SM",
    role: "Stylist & creative director",
    location: "Milan, IT",
    category: "Fashion",
    tags: ["Styling", "Campaigns", "Press"],
    bio: "Wardrobe direction and campaign styling for fashion houses. Selected work and press.",
    track: { title: "Backstage at Marni", artist: "Studio tape" },
    links: [
      { label: "Portfolio", meta: "View" },
      { label: "Press", meta: "PDF" },
      { label: "Studio", meta: "Visit" },
    ],
    accent: {
      text: "text-white/85",
      dot: "bg-white/70",
      soft: "bg-white/[0.08]",
      cover: "from-white/[0.12] via-white/[0.02] to-black/30",
      ring: "border-white/20",
    },
  },
  {
    handle: "theo",
    name: "Theo Blake",
    initials: "TB",
    role: "Streamer & game designer",
    location: "Manchester, UK",
    category: "Gaming",
    tags: ["Streaming", "Game design", "Community"],
    bio: "Streams co-op runs on Thursdays. Building a small game about a haunted lighthouse.",
    track: { title: "Boss Run", artist: "Theo Blake" },
    links: [
      { label: "Watch live", meta: "Stream" },
      { label: "Community", meta: "Chat" },
      { label: "Merch", meta: "Shop" },
    ],
    accent: {
      text: "text-white/90",
      dot: "bg-white/80",
      soft: "bg-white/[0.09]",
      cover: "from-white/[0.18] via-white/[0.05] to-transparent",
      ring: "border-white/20",
    },
  },
];
