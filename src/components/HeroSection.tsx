import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpRight } from 'lucide-react';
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

  const clamped = Math.max(0, Math.min(1, revealProgress));
  const contentTranslate = (1 - clamped) * 24;

  return (
    <section
      ref={sectionRef}
      id="section-hero"
      aria-label="NavGenie Hero"
      className="relative mt-0 h-[200vh] w-full"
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
        className="sticky top-0 z-10 flex h-screen w-full flex-col justify-between overflow-hidden px-6 pt-24 pb-6 sm:px-10 sm:pt-28 sm:pb-8"
        style={{
          opacity: clamped,
        }}
      >
        {/* Option 1: Animated WebGL2 Highland Stage from Approved 3D Stone Monument Render */}
        <HeroBillboard3D revealProgress={clamped} />

        {/* Targeted Scrims: Keep sunlit upper-right ridge & EXPLORE INDIA crisp while grounding UI legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(180deg, rgba(7,8,12,0.72) 0%, rgba(7,8,12,0.10) 18%, rgba(7,8,12,0.0) 48%, rgba(7,8,12,0.22) 76%, #07080c 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'radial-gradient(ellipse at 18% 78%, rgba(7,8,12,0.78) 0%, rgba(7,8,12,0.34) 40%, rgba(7,8,12,0.0) 68%)',
          }}
        />

        {/* Top Spacer */}
        <div />

        {/* Foreground Bottom-Left Editorial Copy & CTAs */}
        <div
          className="relative z-10 max-w-xl mt-auto mb-6 sm:mb-8"
          style={{
            transform: `translate3d(0, ${contentTranslate.toFixed(1)}px, 0)`,
          }}
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/35 backdrop-blur-md px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#f39419]" />
            <span className="font-mono-coord text-[10px] uppercase tracking-[0.22em] text-white/85">
              India Spatial Travel
            </span>
          </div>

          <h2
            className="mt-4 font-display italic font-normal tracking-[-0.02em] leading-[1.02] text-[#f4d7c4]"
            style={{
              fontSize: 'clamp(36px, 5vw, 72px)',
              textShadow: '0 8px 28px rgba(0, 0, 0, 0.72)',
            }}
          >
            Beyond the ordinary
          </h2>

          <p className="mt-3.5 max-w-md text-sm sm:text-base leading-relaxed text-white/85">
            High Himalayan passes, carved Rajasthan sandstone, and monsoon coastlines — composed into one fluid 3D journey around how you move.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onDiscoverClick}
              className="group inline-flex items-center gap-3 rounded-full bg-gradient-to-b from-[#fbf9f5] to-[#e9e2d4] pl-6 pr-2 py-2 text-sm font-medium text-[#07080c] shadow-[0_14px_34px_-6px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-2px_4px_rgba(0,0,0,0.12)] hover:-translate-y-0.5 hover:from-[#f6a53a] hover:to-[#e07e0e] hover:text-white active:translate-y-0 transition-all duration-200 cursor-pointer"
            >
              <span>Discover India</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#07080c] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.22),0_4px_10px_rgba(0,0,0,0.4)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={onReplayOpening}
              className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-gradient-to-b from-white/14 to-black/45 backdrop-blur-md px-5 py-3 text-xs font-medium text-white/95 shadow-[0_12px_28px_-6px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.28)] hover:-translate-y-0.5 hover:from-white/22 hover:text-white active:translate-y-0 transition-all duration-200 cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Replay Portal</span>
            </button>
          </div>
        </div>

        {/* Bottom Metadata Bar */}
        <div className="relative z-10 flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between border-t border-white/15 pt-4 text-[10px] sm:text-[11px] font-mono-coord uppercase tracking-[0.18em] text-white/65">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-white/90">Featured Terrains</span>
            <span>Ladakh · Spiti · Jaipur · Hampi · Kerala · Meghalaya</span>
          </div>

          <button
            type="button"
            onClick={onDiscoverClick}
            className="inline-flex items-center gap-2 text-white/80 hover:text-[#f39419] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>Discover Map</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
