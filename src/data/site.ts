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
  siteUrl: "https://rcatamora.me", // used for link previews, sitemap and robots
  email: "hello@rcatamora.me",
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
  visual: "flow" | "venue" | "quiz" | "cover";
  screenshot?: string; // real capture in /public/projects (2160 × 1418)
  mobileShot?: string; // real phone capture (780 × 1688)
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
    stack: ["Next.js", "Supabase", "PostgreSQL", "WebRTC", "WebSockets", "OAuth2"],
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
    stack: ["Next.js", "React", "Vercel", "Auth", "Booking flows"],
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
    stack: ["Server rendering", "Quiz engine", "SEO", "i18n content"],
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
    stack: ["Canvas editor", "Print math", "PDF output", "Templates"],
    accent: "#d9452b",
    visual: "cover",
    screenshot: "/projects/presswyn.jpg",
    mobileShot: "/projects/presswyn-mobile.jpg",
  },
];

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
