import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Sparkles } from 'lucide-react';
import { INDIA_TOURS, IndiaTour } from '../data/tours';
import { TourCard } from './TourCard';
import { CustomTourModal, TourDossierModal } from './TourDossierModal';

gsap.registerPlugin(ScrollTrigger);

interface FeaturedToursSectionProps {
  onExploreAll: () => void;
  onActiveChange?: (active: boolean) => void;
}

const FEATURED_TOURS = INDIA_TOURS.filter((t) => t.featured);

export function FeaturedToursSection({
  onExploreAll,
  onActiveChange,
}: FeaturedToursSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const pairRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [selectedTour, setSelectedTour] = useState<IndiaTour | null>(null);
  const [customTitle, setCustomTitle] = useState<string | undefined>(undefined);
  const [customOpen, setCustomOpen] = useState(false);

  // Trigger AIDesigner caustics scan when Section 4 mounts (e.g. returning from #tours)
  useEffect(() => {
    const w = window as unknown as { AIFX?: { rescan?: () => void } };
    w.AIFX?.rescan?.();
  }, []);

  // Sync light-theme Navbar cleanly whenever Section 4 is under the header
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 90px',
      end: 'bottom 90px',
      onToggle: (self) => onActiveChange?.(self.isActive),
    });

    return () => st.kill();
  }, [onActiveChange]);

  // Direct-DOM 60fps Lusion Symmetrical 3D Counter-Tilt Per Pair of 2 Cards
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pairCount = Math.ceil(FEATURED_TOURS.length / 2);
    const smoothed = new Float32Array(pairCount);
    let lastTime = performance.now();
    let rafId = 0;

    const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const isDesktop = window.innerWidth >= 768 && !reduce.matches;
      const vh = window.innerHeight || 900;
      const lerp = 1 - Math.exp(-dt * 10);

      for (let p = 0; p < pairCount; p++) {
        const pairEl = pairRefs.current[p];
        const leftCard = cardRefs.current[p * 2];
        const rightCard = cardRefs.current[p * 2 + 1];
        if (!pairEl) continue;

        if (!isDesktop) {
          if (leftCard) leftCard.style.transform = 'none';
          if (rightCard) rightCard.style.transform = 'none';
          continue;
        }

        const rect = pairEl.getBoundingClientRect();
        // 1.0 when entering near bottom edge -> smoothly converges to 0.0 by upper-middle viewport
        const target = clamp01((rect.top - vh * 0.46) / (vh * 0.48));
        smoothed[p] += (target - smoothed[p]) * lerp;
        const k = smoothed[p];

        const tiltDeg = k * 3.8;
        const pitchDeg = k * 6.5;
        const liftPx = k * 28;

        if (leftCard) {
          leftCard.style.transform =
            k < 0.002
              ? 'none'
              : `perspective(1100px) translate3d(0, ${liftPx.toFixed(1)}px, 0) rotateX(${pitchDeg.toFixed(2)}deg) rotateZ(${(-tiltDeg).toFixed(2)}deg)`;
        }
        if (rightCard) {
          rightCard.style.transform =
            k < 0.002
              ? 'none'
              : `perspective(1100px) translate3d(0, ${liftPx.toFixed(1)}px, 0) rotateX(${pitchDeg.toFixed(2)}deg) rotateZ(${tiltDeg.toFixed(2)}deg)`;
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const tourPairs: [IndiaTour, IndiaTour | undefined][] = [];
  for (let i = 0; i < FEATURED_TOURS.length; i += 2) {
    tourPairs.push([FEATURED_TOURS[i], FEATURED_TOURS[i + 1]]);
  }

  return (
    <section
      ref={sectionRef}
      id="section-routes"
      aria-label="Featured India Tours"
      className="relative isolate z-30 bg-[#f4f5f8] text-[#14161a] px-6 sm:px-12 lg:px-16 pt-20 sm:pt-24 pb-28 sm:pb-36 overflow-x-clip"
    >
      {/* Section 4 Only: Studio Alabaster & Warm Sunlit Off-White Caustics */}
      <div
        data-aifx="caustics"
        data-aifx-colors="#e3e0d8,#ebe9e3,#f4f5f8,#faebd6,#ffffff"
        data-aifx-bg="#f4f5f8"
        data-aifx-bg-alpha="0.95"
        data-aifx-speed="0.34"
        data-aifx-scale="0.88"
        data-aifx-intensity="0.85"
        data-aifx-dispersion="0.16"
        data-aifx-rays="0.45"
        data-aifx-depth="0.22"
        data-aifx-wobble="0.55"
        data-aifx-mouse="0.55"
        className="absolute inset-0 -z-10 pointer-events-none"
        aria-hidden="true"
      />
      {/* Top & bottom soft seams blending seamlessly with Section 3's #f4f5f8 handoff */}
      <div
        className="absolute inset-x-0 top-0 h-32 -z-10 pointer-events-none bg-gradient-to-b from-[#f4f5f8] via-[#f4f5f8]/70 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-28 -z-10 pointer-events-none bg-gradient-to-t from-[#f4f5f8] to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1360px]">
        {/* Header Row: Pill + Bold Display Headline & View All Tours CTA */}
        <div className="mb-14 sm:mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#14161a]/12 bg-white px-4 py-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] mb-5">
            <Sparkles className="h-3.5 w-3.5 text-[#f39419]" strokeWidth={1.8} />
            <span className="font-s3-sans text-xs font-medium text-[#14161a]/80">
              Featured Tours
            </span>
            <Sparkles className="h-3.5 w-3.5 text-[#f39419]" strokeWidth={1.8} />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <h2
              className="font-s3-sans font-semibold tracking-[-0.035em] leading-[1.04] text-[#14161a]"
              style={{ fontSize: 'clamp(38px, 4.8vw, 66px)' }}
            >
              Tours{' '}
              <span className="font-s3-display italic font-medium">Crafted</span>{' '}
              for
              <span className="block">Every Traveller</span>
            </h2>

            <div className="flex flex-col items-start lg:items-end gap-5 max-w-md lg:text-right">
              <p className="font-s3-sans text-[14.5px] sm:text-[15.5px] leading-[1.6] text-[#14161a]/65">
                Six flagship India circuits — each curated in balanced pairs linking timeless architecture, wild passes, and slow coastal calm.
              </p>
              <button
                type="button"
                onClick={onExploreAll}
                className="group inline-flex items-center gap-3 rounded-full bg-[#14161a] pl-6 pr-2 py-2 font-s3-sans text-sm font-medium text-white shadow-[0_12px_30px_rgba(13,17,24,0.16)] hover:bg-[#f39419] transition-colors cursor-pointer"
              >
                <span>View All Tours</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#14161a] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* 3 Pairs of 2 Oversized Lusion Counter-Tilting Cards */}
        <div className="space-y-14 sm:space-y-20">
          {tourPairs.map(([leftTour, rightTour], pairIdx) => (
            <div
              key={leftTour.id}
              ref={(el) => {
                pairRefs.current[pairIdx] = el;
              }}
              className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-9 lg:gap-12"
            >
              <div
                ref={(el) => {
                  cardRefs.current[pairIdx * 2] = el;
                }}
                className="will-change-transform"
              >
                <TourCard
                  tour={leftTour}
                  variant="lusion-pair"
                  onSelect={setSelectedTour}
                />
              </div>

              {rightTour && (
                <div
                  ref={(el) => {
                    cardRefs.current[pairIdx * 2 + 1] = el;
                  }}
                  className="will-change-transform"
                >
                  <TourCard
                    tour={rightTour}
                    variant="lusion-pair"
                    onSelect={setSelectedTour}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Tour Dossier & Custom Planner Modals */}
      <TourDossierModal
        tour={selectedTour}
        onClose={() => setSelectedTour(null)}
        onRequestCustom={(title) => {
          setCustomTitle(title);
          setCustomOpen(true);
        }}
      />
      <CustomTourModal
        open={customOpen}
        initialTourTitle={customTitle}
        onClose={() => setCustomOpen(false)}
      />
    </section>
  );
}
