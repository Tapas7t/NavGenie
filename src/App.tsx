import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { CabinToSkyFilmHero, RealCloudDeckBridge } from './components/ui/cabin-to-sky-film-hero';
import { HeroSection } from './components/HeroSection';
import { WhatsAppWidget } from './components/WhatsAppWidget';
import { ManifestoCloudSection } from './components/ManifestoCloudSection';
import { DiscoverSection } from './components/DiscoverSection';
import { FeaturedToursSection } from './components/FeaturedToursSection';
import { JourneyPlanSection } from './components/JourneyPlanSection';
import { JourneyNumbersSection } from './components/JourneyNumbersSection';
import { ClientStoriesSection } from './components/ClientStoriesSection';
import { WaitingForYouSection } from './components/WaitingForYouSection';
import { FooterSection } from './components/FooterSection';
import { ExploreToursPage } from './components/ExploreToursPage';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const openingSectionRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const pendingReturnRef = useRef<string | null>(null);

  const [, setManifestoLight] = useState(false);
  const [, setDiscoverTailLight] = useState(false);
  const [, setSection4InView] = useState(false);
  const [, setSection5InView] = useState(false);
  const [, setSection6InView] = useState(false);
  const [, setSection7InView] = useState(false);
  const [, setSection8InView] = useState(false);
  const [whatsappVisible, setWhatsappVisible] = useState(false);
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
      lerp: 0.11,
      wheelMultiplier: 1.0,
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const sectionIds = [
      'section-hero',
      'section-manifesto',
      'section-discover',
      'section-routes',
      'section-itinerary',
      'section-numbers',
      'section-stories',
      'section-waiting',
      'section-footer',
    ];

    const onTick = (time: number) => {
      const y = window.scrollY;
      const vh = window.innerHeight || 900;
      let minDist = Infinity;
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const arrivalY =
          id === 'section-manifesto' ? el.offsetTop + Math.round(vh * 0.44) : el.offsetTop;
        const d = Math.abs(arrivalY - y);
        if (d < minDist) minDist = d;
      }
      // Show WhatsApp concierge toggle once entering HeroSection onward
      const heroTopY = document.getElementById('section-hero')?.offsetTop ?? Infinity;
      const showWa = y >= heroTopY - vh * 0.35;
      setWhatsappVisible((prev) => (prev === showWa ? prev : showWa));
      // Smooth boundary damping within ±200px of entering a new section,
      // plus unhurried slow-scroll dwell inside the Hero section.
      const heroEl = document.getElementById('section-hero');
      const inHeroZone =
        heroEl != null &&
        y >= heroEl.offsetTop - 160 &&
        y <= heroEl.offsetTop + Math.max(0, heroEl.offsetHeight - vh * 0.85);
      const t = Math.max(0, Math.min(1, 1 - minDist / 200));
      const prox = t * t * (3 - 2 * t);
      if (inHeroZone) {
        lenis.options.wheelMultiplier = 0.56;
        lenis.options.lerp = 0.068;
      } else {
        lenis.options.wheelMultiplier = 0.96 - prox * 0.48;
        lenis.options.lerp = 0.105 - prox * 0.05;
      }

      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    // Coordinated visual arrival cues for middle editorial sections
    const revealEls = Array.from(document.querySelectorAll<HTMLElement>('[data-section-reveal]'));
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-entered');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.06, rootMargin: '0px 0px -4% 0px' }
    );
    for (const el of revealEls) io.observe(el);

    const st = ScrollTrigger.create({
      trigger: openingSectionRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
    });

    ScrollTrigger.refresh();

    if (pendingReturnRef.current) {
      const targetId = pendingReturnRef.current;
      pendingReturnRef.current = null;
      requestAnimationFrame(() => {
        const el = document.getElementById(targetId);
        if (el) {
          const y = Math.round(el.getBoundingClientRect().top + window.scrollY);
          window.scrollTo({ top: y, behavior: 'instant' });
          lenis.scrollTo(y, { immediate: true });
          ScrollTrigger.refresh();
        }
      });
    }

    return () => {
      io.disconnect();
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
    pendingReturnRef.current = 'section-routes';
    setShowAllTours(false);
  };

  const scrollToId = (id: string) => {
    if (id === 'top') {
      if (lenisRef.current) lenisRef.current.scrollTo(0, { duration: 1.5 });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (id === 'section-hero') {
      const heroEl = document.getElementById('section-hero');
      const heroLandY = heroEl
        ? heroEl.offsetTop
        : openingSectionRef.current
          ? openingSectionRef.current.offsetTop + openingSectionRef.current.offsetHeight
          : 0;
      if (lenisRef.current) lenisRef.current.scrollTo(heroLandY, { duration: 1.5 });
      else window.scrollTo({ top: heroLandY, behavior: 'smooth' });
      return;
    }
    const el = document.getElementById(id);
    if (!el) return;
    const elTop = el.getBoundingClientRect().top + window.scrollY;
    const isDesktopDiscover = id === 'section-discover' && window.innerWidth >= 768;
    const targetY = Math.round(
      isDesktopDiscover ? elTop + window.innerHeight * 0.56 : elTop
    );
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.55 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  if (showAllTours) {
    return <ExploreToursPage onBackHome={closeExploreAll} />;
  }

  return (
    <div className="relative min-h-screen bg-[#07080c] text-[#f4f1ea]">
      {/* Vertical Scrollable Sections */}
      <main className="relative">
        {/* SECTION 1 (Experiment): Cabin-to-Sky Film Hero */}
        <div ref={openingSectionRef} className="relative">
          <CabinToSkyFilmHero />
        </div>

        {/* Real Cloud-Deck Image Bridge (film-final.webp Parallax) */}
        <RealCloudDeckBridge />

        {/* SECTION 2: Hero (Sunlit Ridge EXPLORE INDIA behind parting clouds) */}
        <HeroSection
          revealProgress={1}
          onDiscoverClick={() => scrollToId('section-discover')}
          onReplayOpening={() => scrollToId('top')}
          onScrollTo={scrollToId}
        />

        {/* SECTION 2 -> 3 INTERLUDE: Billowing White Cloud Surge + Our Promise Showcase */}
        <ManifestoCloudSection onLightZoneChange={setManifestoLight} />

        {/* SECTION 3 -> Horizontal Entry Into SECTION 4 */}
        <DiscoverSection onLightZoneChange={setDiscoverTailLight} />

        {/* SECTION 4: Featured India Tours Grid + Explore More Tours Entry */}
        <div data-section-reveal className="section-enter">
          <FeaturedToursSection
            onExploreAll={openExploreAll}
            onActiveChange={setSection4InView}
          />
        </div>

        {/* SECTION 5: How We Plan Your Journey (Frosted Dossier Interactive Lookbook) */}
        <JourneyPlanSection onActiveChange={setSection5InView} />

        {/* SECTION 6: Our Journey In Numbers */}
        <div data-section-reveal className="section-enter">
          <JourneyNumbersSection onActiveChange={setSection6InView} />
        </div>

        {/* SECTION 7: Client Stories + Vertical Testimonial Marquee */}
        <div data-section-reveal className="section-enter">
          <ClientStoriesSection onActiveChange={setSection7InView} />
        </div>

        {/* SECTION 8: Every Corner of India is Waiting For You */}
        <div data-section-reveal className="section-enter">
          <WaitingForYouSection
            onStartPlanning={() => scrollToId('section-tours')}
            onActiveChange={setSection8InView}
          />
        </div>

        {/* SECTION 9: Volumetric Cloud + Full-Bleed India Reel + Movie Credits Footer */}
        <FooterSection
          onScrollTo={scrollToId}
          onExploreAll={openExploreAll}
        />
      </main>

      {/* Direct WhatsApp Concierge Toggle (visible from HeroSection onward) */}
      <WhatsAppWidget visible={whatsappVisible} />
    </div>
  );
}
