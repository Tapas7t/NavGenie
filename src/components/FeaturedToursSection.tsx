import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import ArcCardCarousel, { type ArcCardItem } from '@/components/ui/arc-card-carousel';
import { formatInr, INDIA_TOURS, IndiaTour } from '../data/tours';
import { CausticsBackground } from './CausticsBackground';
import { CustomTourModal, TourDossierModal } from './TourDossierModal';

gsap.registerPlugin(ScrollTrigger);

interface FeaturedToursSectionProps {
  onExploreAll: () => void;
  onActiveChange?: (active: boolean) => void;
}

const FEATURED_TOURS = INDIA_TOURS.filter((t) => t.featured);

/** Map full 4K tour image paths cleanly to optimized 1120px Retina WebP wheel assets. */
function getWheelImage(imagePath: string): string {
  const file = imagePath.split('/').pop();
  if (!file) return imagePath;
  return `/images/wheel/${file.replace(/\.(jpg|jpeg|png)$/i, '.webp')}`;
}

export function FeaturedToursSection({
  onExploreAll,
  onActiveChange,
}: FeaturedToursSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const [selectedTour, setSelectedTour] = useState<IndiaTour | null>(null);
  const [customTitle, setCustomTitle] = useState<string | undefined>(undefined);
  const [customOpen, setCustomOpen] = useState(false);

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

  const carouselItems: ArcCardItem[] = useMemo(
    () =>
      FEATURED_TOURS.map((tour) => ({
        src: getWheelImage(tour.image),
        alt: `${tour.title} — ${tour.circuit}`,
        eyebrow: `${tour.categories[0]} · ${tour.duration}`,
        title: tour.title,
        meta: tour.circuit,
        summary: tour.summary,
        price: formatInr(tour.priceInr),
      })),
    []
  );

  return (
    <section
      ref={sectionRef}
      id="section-routes"
      aria-label="Featured India Tours"
      className="relative isolate z-30 bg-[#f4f5f8] text-[#14161a] pt-20 sm:pt-24 pb-10 sm:pb-14 overflow-x-clip"
    >
      {/* Single Viewport-Pinned Studio Alabaster Caustics Canvas Spanning Header + Arc Wheel */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <CausticsBackground className="h-full w-full" />
        </div>
      </div>

      {/* Top & bottom soft seams blending seamlessly with Section 3 and Section 5 (#f4f5f8) */}
      <div
        className="absolute inset-x-0 top-0 h-32 -z-10 pointer-events-none bg-gradient-to-b from-[#f4f5f8] via-[#f4f5f8]/70 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-20 -z-10 pointer-events-none bg-gradient-to-t from-[#f4f5f8]/85 via-[#f4f5f8]/40 to-transparent"
        aria-hidden="true"
      />

      {/* Editorial Header Row */}
      <div className="relative z-10 mx-auto max-w-[1360px] px-6 sm:px-12 lg:px-16 pb-6 sm:pb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#14161a]/12 bg-white px-4 py-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] mb-5">
          <span aria-hidden="true" className="text-[13px] leading-none">🧭</span>
          <span className="font-s3-sans text-xs font-medium text-[#14161a]/80">
            Featured Tours
          </span>
          <span aria-hidden="true" className="text-[13px] leading-none">🏔️</span>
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
              Scroll to rotate through all six flagship India circuits — click any angled card to focus it, or open its full itinerary before continuing downward.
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

      {/* Scroll-Driven Arc Card Wheel (Rolls linearly from Card 01 to Card 06, then releases into Section 5) */}
      <ArcCardCarousel
        items={carouselItems}
        height="100svh"
        scrollPerCard={0.55}
        step={18}
        radius={18}
        loop={false}
        ariaLabel="Featured India Tours Arc Wheel"
        onItemClick={(_item, idx) => {
          const tour = FEATURED_TOURS[idx];
          if (tour) setSelectedTour(tour);
        }}
        renderCaptionActions={(_item, idx) => {
          const tour = FEATURED_TOURS[idx];
          if (!tour) return null;
          return (
            <div className="flex flex-wrap items-center gap-2 sm:gap-3.5">
              <div className="inline-flex items-baseline gap-1 rounded-full border border-[#14161a]/12 bg-white/90 px-3.5 py-2 backdrop-blur-sm shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
                <span className="font-s3-sans text-sm sm:text-lg font-semibold tracking-tight text-[#14161a]">
                  {formatInr(tour.priceInr)}
                </span>
                <span className="font-s3-sans text-[10.5px] sm:text-[11px] text-[#14161a]/55">
                  /person
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTour(tour)}
                className="group inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#f9a638] to-[#eb860e] px-4.5 py-2 font-s3-sans text-xs sm:text-sm font-semibold text-[#14161a] shadow-[0_12px_26px_-6px_rgba(243,148,25,0.42),inset_0_1px_0_rgba(255,255,255,0.55)] hover:-translate-y-0.5 hover:from-[#1b1f27] hover:to-[#0c0e13] hover:text-white active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                <span>View Itinerary</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>

              <button
                type="button"
                onClick={onExploreAll}
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-b from-[#1f242e] to-[#0c0e14] pl-4 pr-3 py-2 font-s3-sans text-xs sm:text-sm font-semibold text-white shadow-[0_14px_30px_-6px_rgba(13,17,24,0.42),inset_0_1px_0_rgba(255,255,255,0.22)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 cursor-pointer"
              >
                <span>Explore More Tours</span>
                <span className="rounded-full bg-[#f39419] px-2 py-0.5 text-[10.5px] font-bold text-[#14161a]">
                  {INDIA_TOURS.length}+
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>
          );
        }}
      />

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
