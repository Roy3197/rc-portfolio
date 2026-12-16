import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import Marquee from "@/components/Marquee";
import SkillRing from "@/components/SkillRing";
import About from "@/components/About";
import Shoji from "@/components/Shoji";
import Contact from "@/components/Contact";
import { countWord, profile, projects } from "@/data/site";

// Structured data so search engines connect the site to the person behind it.
// Socials still pointing at a bare domain (placeholders) are left out of sameAs.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${profile.siteUrl}/#person`,
      name: profile.name,
      url: profile.siteUrl,
      jobTitle: profile.role,
      description: profile.intro,
      email: `mailto:${profile.email}`,
      sameAs: profile.socials.map((s) => s.href).filter((href) => new URL(href).pathname.length > 1),
    },
    {
      "@type": "WebSite",
      "@id": `${profile.siteUrl}/#website`,
      url: profile.siteUrl,
      name: profile.name,
      author: { "@id": `${profile.siteUrl}/#person` },
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Nav />
      <main>
        <Hero />
        <Shoji kanji="作品" seal="作" label="Selected work" sub={`${countWord(projects.length)} products · shipped and live`} />
        <Projects />
        <div className="overflow-hidden py-16">
          <Marquee />
        </div>
        <SkillRing />
        <About />
        <Shoji kanji="縁" seal="縁" label="Let's connect" sub="Night falls · the lanterns rise" />
      </main>
      <Contact fillScreen />
    </>
  );
}
