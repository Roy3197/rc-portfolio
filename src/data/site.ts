// All portfolio content lives here. Swap the placeholders for your real details.

export const profile = {
  name: "Rudy Catamora",
  initials: "RC",
  role: "Full-stack software developer",
  location: "", // optional, e.g. "Manila, PH" — shown in the footer when set
  intro:
    "Seven years building full-stack software with React.js, Next.js, Java, PHP and Node.js — from realtime support platforms to booking systems, language-learning tools and print-ready design utilities.",
  about:
    "I'm Rudy, a full-stack developer with seven years of shipping software end to end — the database schema, the APIs, and the interface people actually touch. I've worked across Java, PHP and JavaScript stacks, and I'm studying Japanese too: I passed the JLPT N5, which is how PracticeNihongo started.",
  facts: [
    { title: "7 years", text: "Building and shipping production web software, front to back." },
    { title: "Full stack", text: "React.js and Next.js up front; Java, PHP and Node.js behind it." },
    { title: "JLPT N5", text: "Studying Japanese — and building tools to help others learn it." },
  ],
  siteUrl: "https://rcatamora.space", // used for link previews, sitemap and robots
  updated: "2026-12-12", // bump when the site's content changes — sitemap lastModified
  email: "hello@rcatamora.space",
  socials: [
    { label: "GitHub", href: "https://github.com/Roy3197" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
  ],
};

export type Project = {
  slug: string;
  index: string;
  title: string;
  kanji: string;
  reading: string;
  url: string;
  domain: string;
  category: string;
  summary: string;
  highlights: string[];
  stack: string[];
  accent: string; // CSS color used for the project's visual
  visual: "flow" | "venue" | "quiz" | "cover" | "salon" | "spell";
  screenshot?: string; // real capture in /public/projects (2160 × 1418)
  mobileShot?: string; // real phone capture (780 × 1688)
  status: "Live" | "Prototype" | "Early access" | "Client preview";
  statusNote?: string; // short line shown under the title on the case-study page
  updated?: string; // YYYY-MM-DD the case study last changed; falls back to profile.updated
};

export const projects: Project[] = [
  {
    slug: "musubiflow",
    index: "01",
    title: "MusubiFlow",
    kanji: "結",
    reading: "musubi · to tie, to connect",
    url: "https://musubiflow.io",
    domain: "musubiflow.io",
    category: "Omnichannel support SaaS",
    summary:
      "One agent workspace for live chat, in-browser voice calls and email, with automatic load-balanced routing so every customer reaches the right person.",
    highlights: [
      "Chat and call routing with per-agent concurrency caps",
      "WebRTC softphone with hold, transfer and recording",
      "Embeddable widget and Google Workspace mailboxes",
      "Bilingual product: English and Japanese",
    ],
    stack: ["Next.js", "Supabase", "PostgreSQL", "WebRTC · SIP.js", "Asterisk", "Gmail API", "next-intl"],
    status: "Live",
    accent: "#4f6bed",
    visual: "flow",
    screenshot: "/projects/musubiflow.jpg",
    mobileShot: "/projects/musubiflow-mobile.jpg",
  },
  {
    slug: "nanahachi",
    index: "02",
    title: "NANAHACHI",
    kanji: "七八",
    reading: "nana-hachi · seven, eight",
    url: "https://nanahachi.vercel.app",
    domain: "nanahachi.vercel.app",
    category: "Coworking & event bar platform",
    summary:
      "Website and member portal for a Makati coworking space that turns into a live acoustic bar after dark — seat booking, memberships, menu and private events.",
    highlights: [
      "Seat reservations with hourly, half-day and day passes",
      "Member and staff portals in one app",
      "Day / night identity: work by day, unwind by night",
      "Event inquiries for meetups, launches and offsites",
    ],
    stack: ["Next.js", "React 19", "TypeScript", "Server Actions", "dnd-kit"],
    status: "Client preview",
    statusNote: "Delivered for client review — awaiting launch on the venue's own domain.",
    accent: "#e09a3e",
    visual: "venue",
    screenshot: "/projects/nanahachi.jpg",
    mobileShot: "/projects/nanahachi-mobile.jpg",
  },
  {
    slug: "practice-nihongo",
    index: "03",
    title: "PracticeNihongo",
    kanji: "語",
    reading: "go · language, word",
    url: "https://practice-nihongo.online",
    domain: "practice-nihongo.online",
    category: "JLPT practice platform",
    summary:
      "Free, instant flashcard quizzes for every JLPT level from N5 to N1 — vocabulary, kanji and grammar — with explanations whenever you miss one.",
    highlights: [
      "Randomized quizzes across five JLPT levels",
      "Context breakdowns that explain the rule you missed",
      "Server-driven, no sign-up required",
      "Clean, focused study interface",
    ],
    stack: ["Next.js", "React 19", "TypeScript", "Server Actions", "Tailwind CSS"],
    status: "Live",
    accent: "#5f9c6b",
    visual: "quiz",
    screenshot: "/projects/practice-nihongo.jpg",
    mobileShot: "/projects/practice-nihongo-mobile.jpg",
  },
  {
    slug: "presswyn",
    index: "04",
    title: "Presswyn",
    kanji: "刷",
    reading: "satsu · to print",
    url: "https://presswyn.online",
    domain: "presswyn.online",
    category: "KDP cover & print tools",
    summary:
      "A browser toolkit for self-publishers: calculate exact trim, bleed and spine sizes, design the full paperback wrap, and generate print-ready puzzle book interiors.",
    highlights: [
      "Cover calculator for trim, bleed and spine width",
      "Canvas editor with trim and safety guides",
      "Genre templates and commercial-use fonts",
      "Word search, maze and cryptogram generators",
    ],
    stack: ["Next.js", "Fabric.js", "pdf-lib", "Supabase", "ONNX Runtime", "AWS Lightsail"],
    status: "Live",
    accent: "#d9452b",
    visual: "cover",
    screenshot: "/projects/presswyn.jpg",
    mobileShot: "/projects/presswyn-mobile.jpg",
  },
  {
    slug: "the-one-beauty",
    index: "05",
    title: "The ONE Beauty",
    kanji: "美",
    reading: "bi · beauty",
    url: "https://the-one-beauty-rose.vercel.app",
    domain: "the-one-beauty-rose.vercel.app",
    category: "Salon website & booking",
    summary:
      "Website and booking system for a Japanese-style beauty salon in Makati — facial, whitening, slimming and hair-removal treatments, reserved online in four short steps.",
    highlights: [
      "Four-step online booking, no account needed",
      "Passwordless “My reservations” with a 6-digit email code",
      "Treatment menu that links straight into booking",
      "Brand story told in English and Japanese",
    ],
    stack: ["Next.js", "Supabase", "PostgreSQL", "Zod", "Email OTP", "Cloudflare Turnstile"],
    status: "Client preview",
    statusNote: "Delivered for client review — awaiting launch on the salon's own domain.",
    accent: "#b8924f",
    visual: "salon",
    screenshot: "/projects/the-one-beauty.jpg",
    mobileShot: "/projects/the-one-beauty-mobile.jpg",
  },
  {
    slug: "kotodama",
    index: "06",
    title: "Kotodama",
    kanji: "言霊",
    reading: "kotodama · the spirit of words",
    url: "https://playkotodama.online",
    domain: "playkotodama.online",
    category: "Japanese learning game",
    summary:
      "A free, ad-free game for learning Japanese where words are spells: catch kana from glowing sprites, compose them into words, and speak a place's name to bring its colour back.",
    highlights: [
      "Catch kana by ear: hear a sound, pick its sprite",
      "Compose kana into words — every word is a spell",
      "Restore the world by speaking a place's name",
      "Voiced by VOICEVOX characters, with a speech fallback",
    ],
    stack: ["Next.js", "Phaser 4", "Zustand", "VOICEVOX", "Vitest", "Playwright"],
    status: "Early access",
    accent: "#cf3f2e",
    visual: "spell",
    screenshot: "/projects/kotodama.jpg",
    mobileShot: "/projects/kotodama-mobile.jpg",
  },
];

const WORDS = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
/** "Six" for 6, falling back to digits past twelve. */
export const countWord = (n: number) => WORDS[n] ?? String(n);

export const capabilities = [
  "React.js",
  "Next.js",
  "TypeScript",
  "Node.js",
  "REST",
  "GraphQL",
  "Java",
  "Spring Boot",
  "Jakarta EE",
  "PHP",
  "Laravel",
  "PostgreSQL",
  "MySQL",
];
