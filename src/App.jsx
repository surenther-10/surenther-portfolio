import { useEffect } from 'react';
import AmbientAtmosphere from './components/ui/AmbientAtmosphere';
import CursorGlow from './components/ui/CursorGlow';
import ScrollProgress from './components/ui/ScrollProgress';
import SocialDock from './components/ui/SocialDock';
import Navbar from './components/sections/Navbar';
import Hero from './components/sections/Hero';
import About from './components/sections/About';
import SectionWaveBridge from './components/ui/SectionWaveBridge';
import Skills from './components/sections/Skills';
import Projects from './components/sections/Projects';
import Experience from './components/sections/Experience';
import Certifications from './components/sections/Certifications';
import Contact from './components/sections/Contact';
import Footer from './components/sections/Footer';
import { ScrollTrigger } from './lib/gsapConfig';

export default function App() {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 300);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#050506] text-[#F5F3EF]">
      <AmbientAtmosphere />
      <CursorGlow />
      <ScrollProgress />
      <SocialDock />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <About />
        <SectionWaveBridge />
        <Skills />
        <Projects />
        <Experience />
        <Certifications />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
