import { useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { IndiaTour, formatInr } from '../data/tours';

interface TourCardProps {
  tour: IndiaTour;
  onSelect: (tour: IndiaTour) => void;
  variant?: 'default' | 'lusion-pair';
}

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function ScrambleMeta({ text }: { text: string }) {
  const elRef = useRef<HTMLDivElement>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) {
      el.textContent = text;
      return;
    }

    let rafId = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || doneRef.current) return;
        doneRef.current = true;
        const start = performance.now();
        const duration = 440;

        const tick = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          const resolved = Math.floor(p * text.length);
          let out = '';
          for (let i = 0; i < text.length; i++) {
            const ch = text[i];
            if (i < resolved || ch === ' ' || ch === '•' || ch === '·' || ch === '/') {
              out += ch;
            } else {
              out += SCRAMBLE_CHARS[(Math.floor(now * 0.08 + i * 7)) % SCRAMBLE_CHARS.length];
            }
          }
          el.textContent = out;
          if (p < 1) {
            rafId = requestAnimationFrame(tick);
          } else {
            el.textContent = text;
          }
        };

        rafId = requestAnimationFrame(tick);
        io.disconnect();
      },
      { threshold: 0.25 }
    );

    io.observe(el);
    return () => {
      io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [text]);

  return (
    <div
      ref={elRef}
      className="font-mono-coord text-[10.5px] sm:text-[11px] uppercase tracking-[0.16em] text-[#14161a]/62 truncate"
    >
      {text}
    </div>
  );
}

export function TourCard({ tour, onSelect, variant = 'default' }: TourCardProps) {
  if (variant === 'lusion-pair') {
    const metaString = `${tour.categories.join(' • ').toUpperCase()} • ${tour.circuit.toUpperCase()} • ${tour.duration}`;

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
        className="group flex flex-col cursor-pointer text-left"
      >
        {/* Oversized Lusion 16:10 Rounded Showcase Frame */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[22px] bg-[#e6e8ee] shadow-[0_14px_40px_rgba(13,17,24,0.08)] transition-shadow duration-300 group-hover:shadow-[0_26px_64px_rgba(13,17,24,0.14)]">
          <img
            src={tour.image}
            alt={`${tour.title} — ${tour.circuit}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.045]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(10,12,18,0.0) 54%, rgba(10,12,18,0.38) 100%)',
            }}
          />

          {/* Top-Right Burnt Amber Hover Action Pill */}
          <div className="pointer-events-none absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#14161a] opacity-0 scale-75 shadow-md transition-all duration-300 group-hover:opacity-100 group-hover:scale-100 group-hover:bg-[#f39419] group-hover:text-white">
            <ArrowUpRight className="h-4 w-4" />
          </div>

          {/* Bottom-Left Category Pills */}
          <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
            {tour.seasonalPick && (
              <span className="rounded-full bg-[#14161a] px-3.5 py-1 font-s3-sans text-[11px] font-medium text-white shadow-sm">
                Seasonal Pick
              </span>
            )}
            <span className="rounded-full bg-white/95 backdrop-blur-sm px-3.5 py-1 font-s3-sans text-[11px] font-medium text-[#14161a] shadow-sm">
              {tour.categories[0]}
            </span>
          </div>
        </div>

        {/* Below-Card Editorial Metadata (Scramble Tagline + Title + INR Rate) */}
        <div className="pt-4 px-1">
          <ScrambleMeta text={metaString} />

          <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="font-s3-sans text-2xl sm:text-[28px] font-semibold tracking-[-0.028em] leading-[1.16] text-[#14161a] group-hover:text-[#b45309] transition-colors">
              {tour.title}
            </h3>
            <div className="flex items-baseline gap-1 shrink-0">
              <span className="font-s3-sans text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#14161a]">
                {formatInr(tour.priceInr)}
              </span>
              <span className="font-s3-sans text-xs text-[#14161a]/55">/person</span>
            </div>
          </div>

          <p className="font-s3-sans mt-1.5 line-clamp-2 text-[14px] leading-[1.55] text-[#14161a]/65 max-w-xl">
            {tour.summary}
          </p>
        </div>
      </article>
    );
  }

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
