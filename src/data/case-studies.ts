// Case-study content for /projects/[slug], keyed by project slug.
// Drafted from each project's codebase. `role` and `why` are Rudy's to write:
// leave them undefined and the page simply skips those parts.

export type CaseStudy = {
  role?: string; // e.g. "Solo — design, front end, back end"
  why?: string; // why the project exists, in Rudy's words
  overview: string;
  built: { title: string; text: string }[];
  problems: { title: string; problem: string; solution: string }[];
  numbers: { value: string; label: string }[];
};

export const caseStudies: Record<string, CaseStudy> = {
  musubiflow: {
    role: "Solo — front end, back end, SQL, Asterisk PBX, voice and email integrations, server setup, CI/CD, deployment, domain and SMTP. Built with Claude as an AI pair programmer.",
    why: "A business needed live chat, phone calls and email handled in one place, and the existing tools were too expensive for what they needed — so I built one.",
    overview:
      "MusubiFlow puts every support channel — website chat, phone calls and email — into one workspace, and decides which agent should answer each conversation. It's multi-tenant, bilingual in English and Japanese, and lets agents take real phone calls in a browser tab with no desk phone or extra software.",
    built: [
      {
        title: "One full-stack app",
        text: "The marketing site, the agent workspace and around 57 API routes live in a single Next.js App Router codebase.",
      },
      {
        title: "Rules in the database",
        text: "Each organisation's data is isolated with Postgres row-level security, and routing and messaging logic runs as database functions, so every client gets the same guarantees.",
      },
      {
        title: "Realtime everywhere",
        text: "Supabase Realtime streams conversation changes to every open workspace, and a presence heartbeat tells the router who is really online.",
      },
      {
        title: "Phones in the browser",
        text: "Calls arrive through a SIP trunk at a self-hosted Asterisk PBX on AWS, which rings agents' browsers over secure WebSockets using SIP.js.",
      },
      {
        title: "Email as a channel",
        text: "Each support mailbox connects through the Gmail API, with per-mailbox OAuth or Google Workspace domain-wide delegation.",
      },
    ],
    problems: [
      {
        title: "One inbox for every channel",
        problem:
          "Chat is instant, a phone call is a live session and email is slow and threaded — three channels with completely different shapes. Agents still need one inbox, one history per customer and one set of routing rules.",
        solution:
          "Every channel becomes the same thing: a conversation. Website chat, calls and email all land in one unified conversations table, with messages and attachments attached and each call tracked as a session linked to its conversation. Chat arrives through the embeddable widget, email through the Gmail API for each connected mailbox, and calls through the PBX. Agents choose which channels they take, the same routing applies to all three, and Realtime pushes every change to each open workspace instantly.",
      },
      {
        title: "Fair, race-safe routing",
        problem:
          "When several customers arrive at once, two agents must never grab the same conversation — and the busiest agent shouldn't keep getting more.",
        solution:
          "Assignment runs inside Postgres. It only considers agents who have that channel switched on, are available, were seen in the last two minutes and are under their concurrency cap (one live call at a time), then picks whoever was assigned least recently. The update only succeeds while the conversation is still unassigned, so simultaneous attempts can't double-assign, and the waiting queue drains automatically the moment an agent frees up.",
      },
      {
        title: "Telephony without a phone",
        problem:
          "Agents needed to answer and place real phone calls from a browser tab — with ring-all and hold — without installing anything.",
        solution:
          "Each agent's browser registers as a WebRTC endpoint on the PBX. Incoming calls ring every available agent at once and the first to answer wins. Outbound calling was first built on the PBX's REST originate API; when that proved unreliable, it was rebuilt as a direct SIP INVITE through the shared trunk.",
      },
    ],
    numbers: [
      { value: "236", label: "commits" },
      { value: "~57", label: "API routes" },
      { value: "96", label: "SQL migrations" },
      { value: "EN · JA", label: "languages" },
    ],
  },

  nanahachi: {
    role: "Solo — front end, back end, data layer and deployment. Built with Claude as an AI pair programmer.",
    why: "The owner of a coworking space in Makati asked me for a website and a booking system that could handle both sides of the business: work by day, bar by night.",
    overview:
      "NANAHACHI is a coworking space in Makati that turns into a live acoustic bar after dark. The project covers its public website plus two portals in one app: members reserve seats and carry a QR pass, while staff run seating, the menu, orders and the bill. The front end is complete and runs on a mock data layer, built to be swapped onto a real database.",
    built: [
      {
        title: "Three audiences, one app",
        text: "Marketing pages, the member app and the staff app sit side by side as route groups, each with its own layout and access check.",
      },
      {
        title: "A swappable data layer",
        text: "Every read and write goes through one typed interface. Today an in-memory mock sits behind it, so moving to a real database won't touch the UI.",
      },
      {
        title: "Typed Server Actions",
        text: "Every mutation returns a typed success-or-error result that the interface can render without guessing.",
      },
      {
        title: "Staff roles",
        text: "Owner, manager and staff — each staff page declares which roles may enter.",
      },
      {
        title: "Signed sessions",
        text: "Sessions are HMAC-signed, http-only cookies, and post-login redirects are checked so they can't be pointed off-site.",
      },
    ],
    problems: [
      {
        title: "Booking rules you can trust",
        problem:
          "A seat booking has to respect opening hours, minimum and maximum lengths, how far ahead you can book, closed seats and other members — without revealing anyone else's reservations.",
        solution:
          "The booking screen uses pure functions to offer only valid 30-minute start times and show which seats are free, built from anonymous busy slots so no member data leaks. The server then re-checks every rule — member status, closed seats, hours, duration, advance window, past times and overlaps on the same seat — all in Manila time.",
      },
      {
        title: "One bill, many orders",
        problem: "At night a member orders several rounds; staff need to settle them together, with a coupon, on one receipt.",
        solution:
          "Settlement gathers the open orders, confirms they belong to one member and aren't already paid, validates the coupon's owner, expiry and usage, applies category-based discounts and issues a sequential receipt number.",
      },
    ],
    numbers: [
      { value: "20", label: "routes" },
      { value: "3", label: "apps in one: public, member, staff" },
      { value: "3", label: "staff roles" },
      { value: "~115", label: "source files" },
    ],
  },

  "practice-nihongo": {
    role: "Solo — front end, back end, question bank, SEO and deployment. Built with Claude as an AI pair programmer.",
    why: "I was studying for the JLPT myself and wanted free, quick practice I could fit into a five-minute break — so I built it.",
    overview:
      "PracticeNihongo is a free JLPT practice site: pick a level from N5 to N1, pick vocabulary, kanji or grammar, and answer as many questions as you like. Miss one and it explains why. There's no account and no setup — the point is to make a five-minute study break effortless.",
    built: [
      {
        title: "Deliberately small",
        text: "A Next.js App Router site with no database and almost no dependencies — cheap to run and quick to load.",
      },
      {
        title: "Question bank on the server",
        text: "About 1,150 questions live in typed modules per level, and each new question arrives through a server action, so the bank never ships to the browser.",
      },
      {
        title: "One focused workspace",
        text: "A single component holds the mode, the current question, the chosen answer and the session score.",
      },
      {
        title: "SEO basics",
        text: "Each level has its own landing page with metadata and a canonical URL, plus a sitemap and robots file.",
      },
    ],
    problems: [
      {
        title: "No guessable answer position",
        problem: "In multiple-choice drills, learners quickly notice when the right answer tends to sit in the same slot.",
        solution:
          "Each question's choices are shuffled with a Fisher–Yates shuffle on a copy before they're sent, and answers are checked by value rather than position — so order never gives anything away, and the shared bank is never changed.",
      },
      {
        title: "Keep the page light",
        problem: "Around 375 KB of question data would make the first visit slow if it shipped to the browser.",
        solution:
          "The bank stays on the server and the browser asks for one question at a time, keeping the page bundle small.",
      },
    ],
    numbers: [
      { value: "~1,150", label: "questions" },
      { value: "5", label: "JLPT levels" },
      { value: "3", label: "study modes" },
      { value: "0", label: "sign-ups needed" },
    ],
  },

  presswyn: {
    role: "Solo — front end, canvas and PDF engine, back end, SQL, CI/CD, AWS server setup and deployment. Built with Claude as an AI pair programmer.",
    why: "I wanted to self-publish on KDP, and working out cover dimensions by hand was painful. Even simple books like puzzle books meant paying for tools on other sites — so I built my own.",
    overview:
      "Presswyn is a browser toolkit for self-publishers on Amazon KDP. It works out the exact size of a paperback cover from trim, paper and page count, gives you a canvas editor with trim, bleed and safety guides drawn in, and generates print-ready puzzle book interiors — word search, mazes, cryptograms and word scrambles.",
    built: [
      {
        title: "Runs in the browser",
        text: "The calculator, editor, puzzle generators and PDF export all run client-side; the server only handles accounts and a font proxy.",
      },
      {
        title: "Pure print maths",
        text: "Trim, bleed, spine and barcode rules live in plain functions with no UI attached.",
      },
      {
        title: "A real canvas editor",
        text: "Built on Fabric.js with layers, undo history, guides, spine text and autosave, and state managed in Zustand.",
      },
      {
        title: "Accounts are optional",
        text: "Signed-out drafts autosave locally; signing in saves projects to Supabase Postgres, protected per user by row-level security.",
      },
      {
        title: "Private background removal",
        text: "An ONNX model runs on the user's own machine, so uploaded images never leave the browser.",
      },
      {
        title: "Shipped by CI",
        text: "GitHub Actions builds a Docker image and deploys it to AWS Lightsail on every push to main.",
      },
    ],
    problems: [
      {
        title: "Exact cover geometry",
        problem:
          "A cover that's a fraction of an inch off gets rejected, and its width depends on the trim size, the paper and the page count.",
        solution:
          "One function computes the spine from page count and paper type, the full wrap as two trims plus spine plus bleed, and converts it all to pixels at 300 DPI. It returns every panel, the barcode keep-out zone (only when it fits) and whether the spine is wide enough for text — validating page counts per paper type along the way.",
      },
      {
        title: "Print files that stay sharp",
        problem:
          "Exports came out blank or mis-scaled when the user had zoomed or panned, and rasterising a 100-page puzzle book produces huge, blurry PDFs.",
        solution:
          "Cover export resets the canvas viewport before rendering, so zoom and pan no longer affect the file. Puzzle books are drawn as vector content with pdf-lib — only custom header and footer bands are rasterised, once — so grids, page numbers and headings stay crisp. Mazes are generated as random spanning trees, which guarantees exactly one solution.",
      },
    ],
    numbers: [
      { value: "4", label: "puzzle generators" },
      { value: "300", label: "DPI output" },
      { value: "15", label: "pages" },
      { value: "CI", label: "deploys to AWS" },
    ],
  },

  "the-one-beauty": {
    role: "Solo — front end, back end, SQL, booking system, SMTP email and deployment. Built with Claude as an AI pair programmer.",
    why: "The salon asked me for a website where clients could reserve their treatments online.",
    overview:
      "The ONE Beauty is a Japanese-style beauty salon in Makati. Its site tells the brand story in English and Japanese, lists every treatment, and lets clients reserve in four short steps with no account — confirmed by a code sent to their email. Staff manage the day from their own portal, and every booking keeps a full audit trail.",
    built: [
      {
        title: "One app, two faces",
        text: "The public site and the staff portal are one Next.js app, and the portal can be served from its own subdomain.",
      },
      {
        title: "Validated Server Actions",
        text: "Every booking and staff action is validated with Zod and rate-limited.",
      },
      {
        title: "Postgres does the hard part",
        text: "Supabase Postgres holds the menu, reservations, blocked times and an append-only log of who did what.",
      },
      {
        title: "Hold, then confirm",
        text: "A new booking is held for 15 minutes while the client enters the emailed code, then becomes confirmed; expired holds are swept automatically.",
      },
      {
        title: "Digital waivers",
        text: "Versioned, append-only consent records, with signed copies generated as PDFs.",
      },
    ],
    problems: [
      {
        title: "No double-booking with several rooms",
        problem:
          "The salon serves several clients at once, so a simple one-booking-per-slot rule doesn't work — but two people still mustn't take the last room.",
        solution:
          "Booking runs as a single Postgres function that takes a per-day lock, counts confirmed bookings and live holds overlapping each 15-minute step, and refuses the booking once capacity is reached. The same rules are mirrored in TypeScript to show available slots, including blocked times and Manila time-zone maths.",
      },
      {
        title: "Passwordless, but safe",
        problem:
          "Clients shouldn't need a password to view or cancel a booking, but codes sent by email have to resist guessing.",
        solution:
          "Six-digit codes come from a cryptographic random source; only a hash tied to the specific booking or email is stored, and checks use constant-time comparison. Attempts, resends and expiry are tracked with limits per IP and per email, and Cloudflare Turnstile keeps bots out of the forms.",
      },
    ],
    numbers: [
      { value: "4", label: "steps to book" },
      { value: "15 min", label: "booking holds" },
      { value: "~17", label: "pages" },
      { value: "6-digit", label: "email codes instead of passwords" },
    ],
  },

  kotodama: {
    role: "Solo — game design, front end, learning engine, voice pipeline, tests and CI. Built with Claude as an AI pair programmer.",
    why: "Flashcards work, but games are fun. I wanted learning Japanese to feel like play — and I think kanji, vocabulary and grammar stick better when you use them to do something.",
    overview:
      "Kotodama is a game for learning Japanese built on one idea: words are spells. You catch kana by ear, compose them into words, and speak a place's name to bring its colour back. Zone 0 is playable now as a guest — free, with no ads and nothing to buy.",
    built: [
      {
        title: "React for the UI, Phaser for the world",
        text: "Phaser 4 renders the world; React draws the HUD, word composer and dialogue. They talk only through a typed event bus and Zustand stores.",
      },
      {
        title: "Rules as pure TypeScript",
        text: "Romaji-to-kana input, dakuten, word validation, conjugation and grammar live outside the engine, so they can be tested on their own.",
      },
      {
        title: "Content as data",
        text: "Kana, words, kanji, quests and zones are JSON, checked by a validation script that catches broken references before every build.",
      },
      {
        title: "Spaced repetition",
        text: "Every kana, word and kanji has its own mastery and due date, scheduled in Leitner boxes; answers are graded from correctness, hints and typing speed.",
      },
      {
        title: "Tested like a product",
        text: "Vitest unit tests, Playwright end-to-end tests on desktop and mobile, and CI that lints, type-checks, tests, validates content and builds on every push.",
      },
    ],
    problems: [
      {
        title: "Real voices, nothing to install",
        problem: "VOICEVOX character voices sound great, but they need a local engine — something players can't be asked to install.",
        solution:
          "A build script pre-renders every Japanese line in the game to audio — about 500 clips — keyed by a hash of voice and text and listed in a manifest. At runtime the game looks up the clip, preloads in batches, lowers the music while a character speaks and stops overlapping lines, falling back to the browser's own speech synthesis when a clip doesn't exist.",
      },
      {
        title: "A learning core you can trust",
        problem: "Bugs in a language game teach people the wrong thing — and game engines are hard to test.",
        solution:
          "All the learning logic is engine-free TypeScript, which makes it possible to simulate a complete Zone 0 playthrough in a test and catch broken progressions before players ever see them.",
      },
    ],
    numbers: [
      { value: "~500", label: "voice clips" },
      { value: "19", label: "unit test files" },
      { value: "5", label: "end-to-end specs" },
      { value: "CI", label: "on every push" },
    ],
  },
};
