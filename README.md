# Rudy Catamora — Portfolio

A showcase of software I've designed, built and shipped end to end — from a realtime support platform to a Japanese learning game. Each project has its own case study covering how it's built and the hardest problems behind it.

**Live:** [rcatamora.space](https://rcatamora.space)

![Rudy Catamora — Full-stack software developer](docs/preview.png)

## Highlights

- **Ink intro** — the kanji 結 is brushed stroke by stroke, then stamped with the site's crane seal (plays once per session).
- **Time-of-day sky** — the page moves from dawn to moonlit night as you scroll; colours, landscape layers and lanterns follow.
- **3D project gallery** — on desktop the work scrolls sideways as a coverflow; screenshots split into layers that lift off in 3D, and the background blends between each project's accent colour.
- **Case studies** — `/projects/[slug]` pages: overview, why it exists, how it's built, hard problems and key numbers.
- **Generated images** — favicon, Apple icon and link previews (site-wide and per case study) are rendered from code with `next/og`, so they never drift from the content.
- **Reduced motion** — the ink intro, the sideways 3D gallery and the scroll reveals switch off when `prefers-reduced-motion` is set.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Cache Components, Turbopack) · React 19 · TypeScript
- Tailwind CSS 4
- [Motion](https://motion.dev) for animation, [Lenis](https://lenis.darkroom.engineering) for smooth scrolling
- [Lucide](https://lucide.dev) and [Simple Icons](https://simpleicons.org) for icons
- Vercel hosting and Vercel Analytics

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
```

| Script          | What it does                      |
| --------------- | --------------------------------- |
| `npm run dev`   | Start the dev server              |
| `npm run build` | Production build (prerenders all pages and images) |
| `npm run start` | Serve the production build        |
| `npm run lint`  | Run ESLint                        |

## Project structure

```
src/
  app/
    page.tsx                  Home: hero, work, toolkit, about, contact
    projects/[slug]/          Case-study pages and their link-preview images
    icon.tsx, apple-icon.tsx  Generated favicon and home-screen icon
    opengraph-image.tsx       Site-wide link preview
    sitemap.ts, robots.ts     Search-engine files
  components/                 Sections, illustrations and effects
    LogoMark.tsx              The crane seal logo (one source for every use)
  data/
    site.ts                   Profile, projects and skills — most edits happen here
    case-studies.ts           Case-study content, keyed by project slug
  lib/
    brand.tsx                 Shared fonts, colours and seal for generated images
assets/fonts/                 Fonts used by generated images
public/projects/              Project screenshots
```

## Editing content

Almost everything you'd want to change is data, not components:

- **Name, role, intro, about, email, socials, site URL** → `profile` in `src/data/site.ts`
- **Project cards** → `projects` in `src/data/site.ts`
- **Case studies** → `src/data/case-studies.ts`
- **Skills marquee and ring** → `capabilities` in `src/data/site.ts`

Counts like "Six products" update automatically from the number of projects.

### Adding a project

1. **Screenshots** — save to `public/projects/`:
   - desktop: `<slug>.jpg`, 2160 × 1418 (a 1080 × 709 viewport at 2×)
   - phone: `<slug>-mobile.jpg`, 780 × 1688 (390 × 844 at 2×)
2. **Card** — add an entry to `projects` in `src/data/site.ts` (slug, index, title, kanji, reading, category, summary, highlights, stack, accent colour, status, screenshots).
3. **Spot illustration** — add a small SVG to `src/components/illustrations.tsx`, register it in `spotArt`, and add its key to the `visual` type.
4. **3D slices** *(optional)* — in `src/components/ProjectVisual.tsx`, add up to three regions of the screenshot to `SLICES`, as top/right/bottom/left insets in percent.
5. **Case study** — add an entry to `src/data/case-studies.ts`.
6. **Kanji for link previews** — generated images use a tiny subset of Shippori Mincho. If the project's kanji is new, regenerate `assets/fonts/ShipporiMincho-Bold-subset.ttf` from the Google Fonts CSS API with every kanji the site uses:

   ```bash
   curl -s "https://fonts.googleapis.com/css2?family=Shippori+Mincho:wght@700&text=<URL-encoded kanji>"
   # then download the .ttf URL from the response
   ```

The case-study page, sitemap entry and link-preview image are created automatically from the slug.

## Deployment

Built for [Vercel](https://vercel.com): import the repository, deploy, then add the custom domain in the project settings. Turn on **Analytics** in the Vercel dashboard to start collecting visits.

If the domain changes, update `siteUrl` in `src/data/site.ts` — link previews, the sitemap, robots and canonical URLs all read from it.

## Credits

- Fonts: [Geist](https://vercel.com/font), [Instrument Serif](https://github.com/Instrument/instrument-serif) and [Shippori Mincho](https://fonts.google.com/specimen/Shippori+Mincho), all under the SIL Open Font License.
- Built with [Claude](https://claude.ai) as an AI pair programmer.

© Rudy Catamora. All rights reserved.
