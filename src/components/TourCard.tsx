import { IndiaTour, formatInr } from '../data/tours';

interface TourCardProps {
  tour: IndiaTour;
  onSelect: (tour: IndiaTour) => void;
}

export function TourCard({ tour, onSelect }: TourCardProps) {
  return (
    <article
      onClick={() => onSelect(tour)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(tour);
        }
      }}
      aria-label={`${tour.title} — ${tour.duration} at ${formatInr(tour.priceInr)} per person`}
      className="group flex flex-col overflow-hidden rounded-[24px] border border-[#14161a]/[0.08] bg-[#ffffff] shadow-[0_6px_26px_rgba(13,17,24,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#14161a]/16 hover:shadow-[0_24px_56px_rgba(13,17,24,0.09)] cursor-pointer text-left"
    >
      {/* Top 4:3 Rounded Photo with Signature Soft White Bottom Mist Fade */}
      <div className="p-2.5 pb-0">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-[#f4f1ea]">
          <img
            src={tour.image}
            alt={`${tour.title} — ${tour.circuit}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(255,255,255,0) 56%, rgba(255,255,255,0.86) 87%, #ffffff 100%)',
            }}
          />

          {/* Bottom-Left Floating Category Badges */}
          <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-1.5">
            {tour.seasonalPick && (
              <span className="rounded-full bg-[#14161a] px-3 py-1 font-s3-sans text-[11px] font-medium text-white shadow-sm">
                Seasonal Pick
              </span>
            )}
            <span className="rounded-full border border-[#14161a]/[0.08] bg-white/95 backdrop-blur-sm px-3 py-1 font-s3-sans text-[11px] font-medium text-[#14161a] shadow-sm">
              {tour.categories[0]}
            </span>
          </div>
        </div>
      </div>

      {/* Card Copy & Footer */}
      <div className="flex flex-1 flex-col justify-between px-5 pt-4 pb-5">
        <div>
          <h3 className="font-s3-sans text-[20px] font-semibold tracking-[-0.025em] leading-[1.22] text-[#14161a] group-hover:text-[#b45309] transition-colors">
            {tour.title}
          </h3>
          <p className="font-s3-sans mt-2 line-clamp-2 text-[13.5px] leading-[1.55] text-[#14161a]/64">
            {tour.summary}
          </p>
        </div>

        <div>
          <div className="my-4 border-t border-dashed border-[#14161a]/15" />
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-1">
              <span className="font-s3-sans text-[23px] font-semibold tracking-[-0.025em] text-[#14161a]">
                {formatInr(tour.priceInr)}
              </span>
              <span className="font-s3-sans text-xs font-medium text-[#14161a]/50">
                /person
              </span>
            </div>
            <span className="rounded-full bg-[#14161a] px-3.5 py-1.5 font-mono-coord text-[11px] font-medium tracking-[0.06em] text-white">
              {tour.duration}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
