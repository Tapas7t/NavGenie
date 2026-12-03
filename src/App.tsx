import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { WorldCanvas3D } from './components/WorldCanvas3D';
import { OpeningSection } from './components/OpeningSection';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { DiscoverSection } from './components/DiscoverSection';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const openingSectionRef = useRef<HTMLElement | null>(null);
  const openingProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const [openingProgress, setOpeningProgress] = useState(0);

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const st = ScrollTrigger.create({
      trigger: openingSectionRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        openingProgressRef.current = self.progress;
        setOpeningProgress(self.progress);
      },
    });

    return () => {
      st.kill();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToId = (id: string) => {
    if (id === 'top') {
      if (lenisRef.current) lenisRef.current.scrollTo(0, { duration: 1.5 });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (id === 'section-hero' && openingSectionRef.current) {
      const heroLandY = Math.max(
        0,
        openingSectionRef.current.offsetTop +
          openingSectionRef.current.offsetHeight -
          window.innerHeight
      );
      if (lenisRef.current) lenisRef.current.scrollTo(heroLandY, { duration: 1.5 });
      else window.scrollTo({ top: heroLandY, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.45 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const heroReveal = Math.max(0, Math.min(1, (openingProgress - 0.72) / 0.26));
  const navVisible = openingProgress > 0.74;

  return (
    <div className="relative min-h-screen bg-[#07080c] text-[#f4f1ea]">
      {/* Fixed Shared WebGL2 Stage + Cloud-Flight Curtain */}
      <WorldCanvas3D openingProgressRef={openingProgressRef} />

      {/* Minimal Navbar (revealed smoothly as volumetric clouds part into Hero) */}
      <Navbar visible={navVisible} onScrollTo={scrollToId} />

      {/* Vertical Scrollable Sections */}
      <main className="relative">
        {/* SECTION 1: Opening Animation (Taj Mahal 6-Stage Disassembly -> Cloud Flight) */}
        <OpeningSection
          sectionRef={openingSectionRef}
          progress={openingProgress}
          onSkipToHero={() => scrollToId('section-hero')}
        />

        {/* SECTION 2: Hero (Pinned underneath parting clouds so zero black gap occurs) */}
        <HeroSection
          revealProgress={heroReveal}
          onDiscoverClick={() => scrollToId('section-discover')}
          onReplayOpening={() => scrollToId('top')}
        />

        {/* SECTION 3: Discover Adventures That Fit You (White Desert curtain + right-to-left India cards) */}
        <DiscoverSection
          onScrollToProgress={(targetY) => {
            if (lenisRef.current) lenisRef.current.scrollTo(targetY, { duration: 1.2 });
            else window.scrollTo({ top: targetY, behavior: 'smooth' });
          }}
        />

        {/* SECTION 4 Landing Placeholder (Interactive 3D India Globe) */}
        <section
          id="section-globe"
          aria-label="Interactive Globe Placeholder"
          className="relative z-30 flex min-h-[70vh] flex-col items-center justify-center border-t border-white/10 bg-[#07080c] px-6 text-center"
        >
          <span className="font-mono-coord rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] uppercase tracking-[0.22em] text-[#f39419]">
            Section 04 · Next Up
          </span>
          <h3 className="font-display mt-5 text-3xl sm:text-5xl text-white">
            Interactive 3D Globe — Global &amp; India Flight Paths
          </h3>
          <p className="mt-3 max-w-lg text-sm text-white/60">
            Once Section 3 feels just right, we&apos;ll design Section 4&apos;s interactive 3D spatial globe and route telemetry right below.
          </p>
        </section>
      </main>
    </div>
  );
}
