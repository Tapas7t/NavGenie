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

  return (
    <section
      ref={sectionRef}
      id="section-routes"
      aria-label="Featured India Tours"
      className="relative z-30 bg-[#ffffff] text-[#14161a] px-6 sm:px-12 lg:px-16 pt-28 pb-24 sm:pb-32"
    >
      <div className="mx-auto max-w-[1320px]">
        {/* Header Row matching reference (Pill + Split Headline & View All Tours CTA) */}
        <div className="mb-12 sm:mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#14161a]/12 bg-white px-4 py-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] mb-5">
            <Sparkles className="h-3.5 w-3.5 text-[#f39419]" strokeWidth={1.8} />
            <span className="font-s3-sans text-xs font-medium text-[#14161a]/80">
              Featured Tours
            </span>
            <Sparkles className="h-3.5 w-3.5 text-[#f39419]" strokeWidth={1.8} />
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <h2
              className="font-s3-sans font-semibold tracking-[-0.035em] leading-[1.06] text-[#14161a]"
              style={{ fontSize: 'clamp(36px, 4.4vw, 60px)' }}
            >
              Tours{' '}
              <span className="font-s3-display italic font-medium">Crafted</span>{' '}
              for
              <span className="block">Every Traveller</span>
            </h2>

            <div className="flex flex-col items-start lg:items-end gap-5 max-w-md lg:text-right">
              <p className="font-s3-sans text-[14.5px] sm:text-[15.5px] leading-[1.6] text-[#14161a]/65">
                Each itinerary blends hidden gems with landmark India experiences, guided by people who live and breathe these places.
              </p>
              <button
                type="button"
                onClick={onExploreAll}
                className="group inline-flex items-center gap-3 rounded-full bg-[#14161a] pl-6 pr-2 py-2 font-s3-sans text-sm font-medium text-white shadow-[0_12px_30px_rgba(13,17,24,0.16)] hover:bg-[#b45309] transition-colors cursor-pointer"
              >
                <span>View All Tours</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#14161a] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* 6 Flagship India Tour Cards (3x2 Desktop Grid) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {FEATURED_TOURS.map((tour) => (
            <TourCard key={tour.id} tour={tour} onSelect={setSelectedTour} />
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
