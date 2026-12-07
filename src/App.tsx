import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { WorldCanvas3D } from './components/WorldCanvas3D';
import { OpeningSection } from './components/OpeningSection';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ManifestoCloudSection } from './components/ManifestoCloudSection';
import { DiscoverSection } from './components/DiscoverSection';
import { FeaturedToursSection } from './components/FeaturedToursSection';
import { JourneyPlanSection } from './components/JourneyPlanSection';
import { JourneyNumbersSection } from './components/JourneyNumbersSection';
import { ClientStoriesSection } from './components/ClientStoriesSection';
import { WaitingForYouSection } from './components/WaitingForYouSection';
import { ExploreToursPage } from './components/ExploreToursPage';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const openingSectionRef = useRef<HTMLElement | null>(null);
  const openingProgressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);

  const [openingProgress, setOpeningProgress] = useState(0);
  const [manifestoLight, setManifestoLight] = useState(false);
  const [discoverTailLight, setDiscoverTailLight] = useState(false);
  const [section4InView, setSection4InView] = useState(false);
  const [section5InView, setSection5InView] = useState(false);
  const [section6InView, setSection6InView] = useState(false);
  const [section7InView, setSection7InView] = useState(false);
  const [section8InView, setSection8InView] = useState(false);
  const [showAllTours, setShowAllTours] = useState(
    () => typeof window !== 'undefined' && window.location.hash === '#tours'
  );

  useEffect(() => {
    const syncHash = () => {
      setShowAllTours(window.location.hash === '#tours');
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    if (showAllTours) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }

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

    ScrollTrigger.refresh();

    return () => {
      st.kill();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [showAllTours]);

  const openExploreAll = () => {
    window.location.hash = '#tours';
    setShowAllTours(true);
  };

  const closeExploreAll = () => {
    if (window.location.hash === '#tours') {
      window.history.pushState('', document.title, window.location.pathname + window.location.search);
    }
    setShowAllTours(false);
    requestAnimationFrame(() => {
      const el = document.getElementById('section-routes');
      if (el) window.scrollTo({ top: el.offsetTop, behavior: 'instant' });
    });
  };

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
      ? el.offsetTop + Math.round(window.innerHeight * 0.56)
      : el.offsetTop;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.55 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  const heroReveal = Math.max(0, Math.min(1, (openingProgress - 0.72) / 0.26));
  const navVisible = openingProgress > 0.74;
  const lightNavbar =
    manifestoLight ||
    discoverTailLight ||
    section4InView ||
    section5InView ||
    section6InView ||
    section7InView ||
    section8InView;

  if (showAllTours) {
    return <ExploreToursPage onBackHome={closeExploreAll} />;
  }

  return (
    <div className="relative min-h-screen bg-[#07080c] text-[#f4f1ea]">
      {/* Fixed Shared WebGL2 Stage + Cloud-Flight Curtain */}
      <WorldCanvas3D openingProgressRef={openingProgressRef} />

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
          revealProgress={heroReveal}
          onDiscoverClick={() => scrollToId('section-discover')}
          onReplayOpening={() => scrollToId('top')}
        />

        {/* SECTION 2 -> 3 INTERLUDE: Billowing White Cloud Surge + Our Promise Showcase */}
        <ManifestoCloudSection onLightZoneChange={setManifestoLight} />

        {/* SECTION 3 -> Horizontal Entry Into SECTION 4 */}
        <DiscoverSection onLightZoneChange={setDiscoverTailLight} />

        {/* SECTION 4: Featured India Tours Grid + Explore More Tours Entry */}
        <FeaturedToursSection
          onExploreAll={openExploreAll}
          onActiveChange={setSection4InView}
        />

        {/* SECTION 5: How We Plan Your Journey (Frosted Dossier Interactive Lookbook) */}
        <JourneyPlanSection onActiveChange={setSection5InView} />

        {/* SECTION 6: Our Journey In Numbers */}
        <JourneyNumbersSection onActiveChange={setSection6InView} />

        {/* SECTION 7: Client Stories + Vertical Testimonial Marquee */}
        <ClientStoriesSection onActiveChange={setSection7InView} />

        {/* SECTION 8: Every Corner of India is Waiting For You */}
        <WaitingForYouSection
          onStartPlanning={() => scrollToId('section-tours')}
          onActiveChange={setSection8InView}
        />

        {/* FOOTER Placeholder */}
        <section
          id="section-footer"
          aria-label="Footer Placeholder"
          className="relative z-30 flex min-h-[45vh] flex-col items-center justify-center border-t border-white/10 bg-[#07080c] px-6 text-center"
        >
          <span className="font-mono-coord rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[11px] uppercase tracking-[0.22em] text-[#f39419]">
            Footer · Next Up
          </span>
          <h3 className="font-display mt-4 text-3xl sm:text-4xl text-white">
            NavGenie Footer
          </h3>
          <p className="mt-2 max-w-md text-sm text-white/60">
            With &ldquo;Every Corner of India is Waiting For You&rdquo; live above, we&apos;ll build the footer right here next.
          </p>
        </section>
      </main>
    </div>
  );
}
