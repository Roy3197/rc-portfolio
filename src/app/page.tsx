import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Projects from "@/components/Projects";
import Marquee from "@/components/Marquee";
import SkillRing from "@/components/SkillRing";
import About from "@/components/About";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Projects />
        <div className="overflow-hidden py-16">
          <Marquee />
        </div>
        <SkillRing />
        <About />
      </main>
      <Contact />
    </>
  );
}
