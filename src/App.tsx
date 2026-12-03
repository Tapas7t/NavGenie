import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { WorldCanvas3D } from './components/WorldCanvas3D';
import { OpeningSection } from './components/OpeningSection';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SectionCloudBridge } from './components/SectionCloudBridge';
import { DiscoverSection } from './components/DiscoverSection';
import { FlightRouteSection } from './components/FlightRouteSection';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const openingSectionRef = useRef<HTMLElement | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const openingProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);

  const [openingProgress, setOpeningProgress] = useState(0);
  const [cloudBridgeLight, setCloudBridgeLight] = useState(false);
  const [discoverTailLight, setDiscoverTailLight] = useState(false);
  const [section4InView, setSection4InView] = useState(false);

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.062,
      wheelMultiplier: 0.9,
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    let lastQuantized = -1;
    const st = ScrollTrigger.create({
      trigger: openingSectionRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        openingProgressRef.current = self.progress;
        const q = Math.round(self.progress * 200) / 200;
        if (q !== lastQuantized) {
          lastQuantized = q;
          setOpeningProgress(self.progress);
        }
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
    const isDesktopDiscover = id === 'section-discover' && window.innerWidth >= 768;
    const targetY = isDesktopDiscover
      ? el.offsetTop + Math.round(window.innerHeight * 0.6)
      : el.offsetTop;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.55 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  const heroReveal = Math.max(0, Math.min(1, (openingProgress - 0.72) / 0.26));
  const navVisible = openingProgress > 0.74;
  const lightNavbar = cloudBridgeLight || discoverTailLight || section4InView;

  return (
    <div className="relative min-h-screen bg-[#07080c] text-[#f4f1ea]">
      {/* Fixed Shared WebGL2 Stage + Cloud-Flight Curtain */}
      <WorldCanvas3D openingProgressRef={openingProgressRef} />

      {/* Section 2 -> Section 3 Volumetric Cloud Veil Transition Bridge */}
      <SectionCloudBridge
        heroSectionRef={heroSectionRef}
        onLightZoneChange={setCloudBridgeLight}
      />

      {/* Minimal Navbar (adapts smoothly to dark sections & light cloud/paper sections) */}
      <Navbar visible={navVisible} lightTheme={lightNavbar} onScrollTo={scrollToId} />

      {/* Vertical Scrollable Sections */}
      <main className="relative">
        {/* SECTION 1: Opening Animation (Taj Mahal 6-Stage Disassembly -> Cloud Flight) */}
        <OpeningSection
          sectionRef={openingSectionRef}
          progress={openingProgress}
          onSkipToHero={() => scrollToId('section-hero')}
        />

        {/* SECTION 2: Hero (Sunlit Ridge EXPLORE INDIA behind parting clouds) */}
        <HeroSection
          sectionRef={heroSectionRef}
          revealProgress={heroReveal}
          onDiscoverClick={() => scrollToId('section-discover')}
          onReplayOpening={() => scrollToId('top')}
        />

        {/* SECTION 3 -> Horizontal Entry Into SECTION 4 */}
        <DiscoverSection onLightZoneChange={setDiscoverTailLight} />

        {/* SECTION 4: Off-White Spatial Route Canvas & Live Scroll Flight Telemetry */}
        <FlightRouteSection
          onNextSection={() => scrollToId('section-companion')}
          onActiveChange={setSection4InView}
        />

        {/* SECTION 5 Placeholder (Meet Your AI Companion) */}
        <section
          id="section-companion"
          aria-label="Meet Your AI Companion Placeholder"
          className="relative z-30 flex min-h-[70vh] flex-col items-center justify-center border-t border-white/10 bg-[#07080c] px-6 text-center"
        >
          <span className="font-mono-coord rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] uppercase tracking-[0.22em] text-[#f39419]">
            Section 05 · Next Up
          </span>
          <h3 className="font-display mt-5 text-3xl sm:text-5xl text-white">
            Meet Your AI Companion
          </h3>
          <p className="mt-3 max-w-lg text-sm text-white/60">
            Once Section 4&apos;s horizontal-to-vertical off-white flight telemetry feels locked in, we&apos;ll build Section 5 right here.
          </p>
        </section>
      </main>
    </div>
  );
}
