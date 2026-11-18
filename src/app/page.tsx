import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import Marquee from "@/components/Marquee";
import SkillRing from "@/components/SkillRing";
import About from "@/components/About";
import Shoji from "@/components/Shoji";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Shoji kanji="作品" seal="作" label="Selected work" sub="Four products · shipped and live" />
        <Projects />
        <div className="overflow-hidden py-16">
          <Marquee />
        </div>
        <SkillRing />
        <About />
        <Shoji kanji="縁" seal="縁" label="Let's connect" sub="Night falls · the lanterns rise" />
      </main>
      <Contact />
    </>
  );
}
