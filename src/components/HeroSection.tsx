import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Search, Sparkles } from 'lucide-react';
import { HeroBillboard3D } from './HeroBillboard3D';
import { Navbar } from './Navbar';

interface HeroSectionProps {
  revealProgress: number; // 0 -> 1 as Opening clouds part
  onDiscoverClick: () => void;
  onReplayOpening: () => void;
  onScrollTo: (targetId: string) => void;
}

export function HeroSection({
  revealProgress,
  onDiscoverClick,
  onReplayOpening,
  onScrollTo,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [navVisible, setNavVisible] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let rafId = 0;
    const sync = () => {
      rafId = 0;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Only show Navbar once Hero reaches the top of the viewport (never mid-cloud)
      const show = rect.top <= 36 && rect.bottom > 120;
      setNavVisible((prev) => (prev === show ? prev : show));
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (q.includes('plan') || q.includes('itinerary')) {
      onScrollTo('section-itinerary');
    } else if (q.includes('discover') || q.includes('map')) {
      onScrollTo('section-discover');
    } else {
      onScrollTo('section-routes');
    }
  };

  const clamped = Math.max(0, Math.min(1, revealProgress));
  const contentTranslate = (1 - clamped) * 24;

  return (
    <section
      ref={sectionRef}
      id="section-hero"
      aria-label="NavGenie Hero"
      className="relative mt-0 h-[260vh] w-full"
    >
      {/* Hero-Only Navbar (appears only once Hero settles at top of viewport) */}
      <div
        className="sticky top-0 z-30 -mb-[68px] px-6 pt-5 sm:px-10 sm:pt-6 transition-all duration-300 pointer-events-none"
        style={{
          opacity: navVisible ? 1 : 0,
          transform: navVisible ? 'translateY(0)' : 'translateY(-10px)',
        }}
      >
        <div className={navVisible ? 'pointer-events-auto' : 'pointer-events-none'}>
          <Navbar onScrollTo={onScrollTo} />
        </div>
      </div>

      <div
        className="sticky top-0 z-10 flex h-screen w-full flex-col justify-between overflow-hidden px-6 pt-20 pb-6 sm:px-10 sm:pt-24 sm:pb-8"
        style={{
          opacity: clamped,
        }}
      >
        {/* Animated WebGL2 Highland Stage from Approved 3D Stone Monument Render */}
        <HeroBillboard3D revealProgress={clamped} />

        {/* Targeted Scrims: Soft depth behind centered headline while keeping EXPLORE INDIA crisp */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,8,12,0.68) 0%, rgba(7,8,12,0.22) 32%, rgba(7,8,12,0.16) 62%, #07080c 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'radial-gradient(ellipse at 50% 42%, rgba(7,8,12,0.52) 0%, rgba(7,8,12,0.18) 48%, rgba(7,8,12,0.0) 76%)',
          }}
        />

        {/* Top Spacer */}
        <div />

        {/* Centered Editorial Copy & Search Pill */}
        <div
          className="relative z-10 mx-auto my-auto flex max-w-2xl flex-col items-center text-center"
          style={{
            transform: `translate3d(0, ${contentTranslate.toFixed(1)}px, 0)`,
          }}
        >
          {/* Warm Cream Pill Badge */}
          <div className="inline-flex items-center gap-2 rounded-full bg-[#fbf2d8] px-4 py-1.5 text-[11px] font-medium tracking-[0.01em] text-[#2a2216] shadow-[0_8px_24px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.9)]">
            <Sparkles className="h-3 w-3 text-[#d97b29]" />
            <span>Curated India Journeys</span>
            <Sparkles className="h-3 w-3 text-[#d97b29]" />
          </div>

          {/* Two-Line Editorial Headline */}
          <h2
            className="mt-5 font-s3-sans font-semibold tracking-[-0.035em] leading-[1.03] text-white"
            style={{
              fontSize: 'clamp(42px, 6.2vw, 84px)',
              textShadow: '0 10px 36px rgba(0, 0, 0, 0.55)',
            }}
          >
            Travel Beyond
            <br />
            the{' '}
            <span className="font-display italic font-normal text-[#f7e7d4]">
              Ordinary
            </span>
          </h2>

          <p className="mt-4 max-w-lg text-sm sm:text-[15px] leading-relaxed text-white/88 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]">
            Handpicked Indian destinations, curated itineraries, and local expertise so every journey feels like it was made just for you.
          </p>

          {/* Centered Search Tours Pill */}
          <form
            onSubmit={handleSearch}
            className="mt-7 flex w-full max-w-[460px] items-center rounded-full bg-gradient-to-b from-white to-[#f2eee7] p-1.5 pl-5 shadow-[0_18px_42px_-8px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.95)]"
          >
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tours across India..."
              aria-label="Search tours across India"
              className="w-full bg-transparent text-sm text-[#111318] placeholder:text-[#111318]/50 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search tours"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#1f232c] to-[#0b0d12] text-white shadow-[0_6px_16px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] transition-transform hover:scale-105 cursor-pointer"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>
        </div>

        {/* Bottom Metadata & Replay Bar */}
        <div className="relative z-10 flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between border-t border-white/15 pt-4 text-[10px] sm:text-[11px] font-mono-coord uppercase tracking-[0.18em] text-white/65">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-white/90">Featured Terrains</span>
            <span>Ladakh · Spiti · Jaipur · Hampi · Kerala · Meghalaya</span>
          </div>

          <div className="flex items-center gap-5 self-start sm:self-auto">
            <button
              type="button"
              onClick={onReplayOpening}
              className="inline-flex items-center gap-1.5 text-white/75 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Replay Flight</span>
            </button>
            <button
              type="button"
              onClick={onDiscoverClick}
              className="inline-flex items-center gap-1.5 text-white/85 hover:text-[#f39419] transition-colors cursor-pointer"
            >
              <span>Discover Map</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
