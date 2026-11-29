/** Content shared across the site's pages that isn't part of the portfolio data itself. */

export const AI_POLICY_URL = "https://github.com/Anikhet/prunecss/blob/main/AI_POLICY.md";

/** Top-level pages, in nav order. */
export const NAV = [
  { label: "Projects", href: "/work" },
  { label: "Writing", href: "/writing" },
  { label: "Frames", href: "/frames" },
  { label: "Off duty", href: "/off-duty" },
] as const;

export type NavHref = (typeof NAV)[number]["href"];

/** Project categories for /work, in display order. Each project's `category` is one of these ids. */
export const PROJECT_CATEGORIES = [
  { id: "tools", title: "Developer tools", blurb: "Command-line tools and libraries for other engineers." },
  { id: "ai", title: "AI and agents", blurb: "Agents that use real tools, and AI systems that do real work." },
  { id: "apps", title: "Apps", blurb: "Products for everyday people, on the web and in the App Store." },
  { id: "games", title: "Games and simulations", blurb: "3D worlds, physics, and cars that learn to drive." },
  { id: "earlier", title: "Earlier", blurb: "Learning projects from when I was starting out." },
] as const;

/** Long-form writing that lives in project repos, newest first. */
export const WRITING_SAMPLES = [
  {
    title: "How I write code with AI",
    href: AI_POLICY_URL,
    date: "Nov 2026",
    blurb: "The AI policy for prunecss: what Claude Code writes, and what every change still has to pass.",
  },
  {
    title: "Benchmarking prunecss against PurgeCSS: correctness before speed",
    href: "https://github.com/Anikhet/prunecss/blob/main/BENCHMARKS.md",
    date: "Nov 2026",
    blurb: "Speed, memory and output size, with every result checked for CSS that a page still needs.",
  },
  {
    title: "How prunecss decides which CSS can never match",
    href: "https://github.com/Anikhet/prunecss/blob/main/ARCHITECTURE.md",
    date: "Nov 2026",
    blurb: "A tour of the scanner, the selector matcher and the pruner.",
  },
  {
    title: "Why a breadboard is the hardest surface for a clicking agent",
    href: "https://github.com/Anikhet/protoboard#readme",
    date: "Aug 2026",
    blurb: "Tool calls instead of pixels, and why an agent should measure the circuit it builds.",
  },
];

/**
 * Telescope photos for /frames, in display order. `thumb` is a tight crop used in the grid
 * when the subject is a speck in a large black frame; the lightbox always shows `src`.
 */
export const FRAMES = [
  { src: "/astro-saturn-rings.jpg", thumb: "/thumb-saturn.jpg", caption: "Saturn and its rings" },
  { src: "/astro-jupiter.jpg", thumb: "/thumb-jupiter.jpg", caption: "Jupiter and its cloud bands" },
  { src: "/astro-full-moon.jpg", caption: "Full Moon" },
  { src: "/astro-moon-terminator.jpg", caption: "Lunar terminator" },
  { src: "/astro-moon-craters-closeup.jpg", caption: "Craters, up close" },
  { src: "/astro-star-cluster.jpg", caption: "Star cluster" },
  { src: "/astro-milky-way.jpg", caption: "Milky Way" },
  { src: "/astro-moon-half-disc.jpg", caption: "Waxing Moon" },
  { src: "/astro-moon-disc.jpg", caption: "Lunar disc" },
  { src: "/astro-saturn.jpg", thumb: "/thumb-saturn2.jpg", caption: "Saturn" },
  { src: "/astro-saturn-portrait.jpg", thumb: "/thumb-saturn3.jpg", caption: "Saturn, another night" },
];

export type Frame = (typeof FRAMES)[number];
