import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { INDIA_TOURS, IndiaTour, TOUR_CATEGORIES, TourCategory } from '../data/tours';
import { TourCard } from './TourCard';
import { CustomTourModal, TourDossierModal } from './TourDossierModal';

interface ExploreToursPageProps {
  onBackHome: () => void;
}

export function ExploreToursPage({ onBackHome }: ExploreToursPageProps) {
  const [activeCategory, setActiveCategory] = useState<'All Tours' | TourCategory>('All Tours');
  const [showAll, setShowAll] = useState(false);
  const [selectedTour, setSelectedTour] = useState<IndiaTour | null>(null);
  const [customTitle, setCustomTitle] = useState<string | undefined>(undefined);
  const [customOpen, setCustomOpen] = useState(false);

  const filteredTours = useMemo(() => {
    if (activeCategory === 'All Tours') return INDIA_TOURS;
    return INDIA_TOURS.filter((t) => t.categories.includes(activeCategory));
  }, [activeCategory]);

  const visibleTours =
    activeCategory === 'All Tours' && !showAll
      ? filteredTours.slice(0, 6)
      : filteredTours;

  const canLoadMore = activeCategory === 'All Tours' && !showAll && filteredTours.length > 6;

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#14161a]">
      {/* Clean Sticky Header */}
      <header className="sticky top-0 z-40 h-[76px] flex items-center justify-between px-6 sm:px-12 bg-white/90 backdrop-blur-md border-b border-[#14161a]/[0.06]">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2.5 rounded-full border border-[#14161a]/15 bg-white px-4 py-2 font-s3-sans text-xs font-medium text-[#14161a] hover:bg-[#14161a] hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to Experience</span>
        </button>

        <button
          type="button"
          onClick={onBackHome}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
            className="text-[#c26d12] transition-transform duration-500 group-hover:rotate-45"
          >
            <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
            <path d="M12 3.5L14.2 12L12 20.5L9.8 12L12 3.5Z" fill="currentColor" />
          </svg>
          <span className="text-sm font-medium uppercase tracking-[0.26em] text-[#14161a]">
            NavGenie
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setCustomTitle(undefined);
            setCustomOpen(true);
          }}
          className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#14161a] px-4 py-2 text-xs font-medium text-white hover:bg-[#b45309] transition-colors cursor-pointer"
        >
          <span>Custom Trip</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </header>

      <main className="mx-auto max-w-[1360px] px-5 sm:px-10 pt-6 pb-24">
        {/* 1. Full-Bleed Rounded Moody Waterfall Hero Banner ("Tours Crafted for You") */}
        <section
          aria-label="Explore All India Tours Banner"
          className="relative h-[440px] sm:h-[520px] w-full overflow-hidden rounded-[26px] border border-[#14161a]/10 bg-[#1a221d] flex items-center justify-center px-6 text-center"
        >
          <img
            src="/images/meghalaya-4k.jpg"
            alt="Meghalaya monsoon misty gorge waterfalls in India"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(12,18,16,0.48) 0%, rgba(12,18,16,0.62) 55%, rgba(12,18,16,0.52) 100%)',
            }}
          />

          <div className="relative z-10 max-w-2xl">
            <h1
              className="font-s3-sans font-semibold tracking-[-0.035em] leading-[1.06] text-white"
              style={{
                fontSize: 'clamp(38px, 5vw, 68px)',
                textShadow: '0 8px 34px rgba(0, 0, 0, 0.45)',
              }}
            >
              Tours{' '}
              <span className="font-s3-display italic font-normal text-[#f4d7c4]">
                Crafted
              </span>{' '}
              for You
            </h1>
            <p className="font-s3-sans mt-4 text-sm sm:text-base leading-relaxed text-white/90 max-w-lg mx-auto">
              From short heritage escapes to high-altitude Himalayan traverses — every India itinerary is built around depth, not just distance.
            </p>
          </div>
        </section>

        {/* 2. Interactive Filter Bar ("Filter by:") */}
        <section aria-label="Filter India Tours" className="mt-14 text-center">
          <div className="font-s3-sans text-sm font-medium text-[#14161a]/75 mb-4">
            Filter by:
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            {TOUR_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => {
                    setActiveCategory(category);
                    setShowAll(category !== 'All Tours');
                  }}
                  className={`rounded-full border px-5 py-2 font-s3-sans text-xs sm:text-[13px] font-medium transition-all cursor-pointer ${
                    active
                      ? 'border-[#14161a] bg-[#14161a] text-white shadow-sm'
                      : 'border-[#14161a]/12 bg-white text-[#14161a]/75 hover:border-[#14161a]/30 hover:text-[#14161a]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Catalog Grid + Load More */}
        <section aria-label="All India Tours Catalog" className="mt-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {visibleTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} onSelect={setSelectedTour} />
            ))}
          </div>

          {canLoadMore && (
            <div className="mt-12 flex justify-center">
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="rounded-full bg-[#14161a] px-8 py-3 font-s3-sans text-sm font-medium text-white shadow-[0_12px_30px_rgba(13,17,24,0.14)] hover:bg-[#b45309] transition-colors cursor-pointer"
              >
                Load More Tours ({filteredTours.length - visibleTours.length} more)
              </button>
            </div>
          )}
        </section>

        {/* 4. Playful Pastel Pink "Can't Find What You're Looking For?" Banner */}
        <section aria-label="Request Custom Tour" className="mt-20 flex justify-center">
          <div className="relative w-full max-w-[680px] rounded-[26px] bg-[#ffd9e6] p-2.5 shadow-[0_24px_60px_rgba(244,170,196,0.22)]">
            {/* Playful Googly Peek-Eyes Sticker at Top-Right Corner */}
            <svg
              width="66"
              height="66"
              viewBox="0 0 80 80"
              aria-hidden="true"
              className="pointer-events-none absolute -top-7 -right-4 sm:-right-7 z-20 rotate-12 drop-shadow-md"
            >
              <g>
                <ellipse cx="27" cy="40" rx="18" ry="23" fill="#ffffff" stroke="#2d3138" strokeWidth="5" />
                <ellipse cx="53" cy="36" rx="16" ry="21" fill="#ffffff" stroke="#2d3138" strokeWidth="5" />
                <circle cx="24" cy="44" r="9" fill="#2cc2d4" />
                <circle cx="23" cy="45" r="5" fill="#1b2028" />
                <circle cx="20" cy="41" r="2.2" fill="#ffffff" />
                <circle cx="50" cy="40" r="8" fill="#2cc2d4" />
                <circle cx="49" cy="41" r="4.5" fill="#1b2028" />
                <circle cx="47" cy="37" r="2" fill="#ffffff" />
              </g>
            </svg>

            <div className="rounded-[20px] border border-dashed border-white/85 px-6 sm:px-8 py-6 grid grid-cols-1 sm:grid-cols-12 items-center gap-6">
              {/* Left Stacked Dual India Photo Previews */}
              <div className="sm:col-span-5 flex flex-col gap-3">
                <div className="h-24 w-full overflow-hidden rounded-xl border border-white/70 shadow-sm">
                  <img
                    src="/images/jaisalmer-4k.jpg"
                    alt="Jaisalmer desert fortress preview"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="h-24 w-full overflow-hidden rounded-xl border border-white/70 shadow-sm">
                  <img
                    src="/images/spiti-4k.jpg"
                    alt="Spiti Valley snow peaks preview"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Right Text & White Request Button */}
              <div className="sm:col-span-7 text-left">
                <h2 className="font-s3-sans text-2xl sm:text-[28px] font-semibold tracking-[-0.03em] leading-[1.14] text-[#14161a]">
                  Can&apos;t Find What
                  <br />
                  You&apos;re{' '}
                  <span className="font-s3-display italic font-medium">Looking</span> For?
                </h2>

                <button
                  type="button"
                  onClick={() => {
                    setCustomTitle('Bespoke Multi-Region India');
                    setCustomOpen(true);
                  }}
                  className="group mt-5 inline-flex items-center gap-3 rounded-full bg-white pl-5 pr-2 py-2 font-s3-sans text-xs sm:text-[13px] font-semibold text-[#14161a] shadow-sm hover:bg-[#14161a] hover:text-white transition-colors cursor-pointer"
                >
                  <span>Request a Custom Tour</span>
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#ffd9e6] text-[#14161a] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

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
    </div>
  );
}
