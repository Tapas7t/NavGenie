import { useEffect, useState } from 'react';
import { Calendar, Check, Compass, MapPin, Sparkles, X } from 'lucide-react';
import { IndiaTour, formatInr } from '../data/tours';

interface TourDossierModalProps {
  tour: IndiaTour | null;
  onClose: () => void;
  onRequestCustom?: (tourTitle?: string) => void;
}

export function TourDossierModal({
  tour,
  onClose,
  onRequestCustom,
}: TourDossierModalProps) {
  useEffect(() => {
    if (!tour) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tour, onClose]);

  if (!tour) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${tour.title} Dossier`}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 backdrop-blur-md p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl overflow-hidden rounded-[26px] border border-[#14161a]/10 bg-[#ffffff] text-[#14161a] shadow-[0_32px_90px_rgba(0,0,0,0.3)] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close tour dossier"
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white hover:bg-[#b45309] transition-colors cursor-pointer backdrop-blur-md"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Banner Photo with Smooth White Bottom Merge */}
        <div className="relative h-56 sm:h-72 w-full overflow-hidden">
          <img
            src={tour.image}
            alt={tour.title}
            className="h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(13,17,24,0.28) 0%, rgba(255,255,255,0) 48%, rgba(255,255,255,0.92) 90%, #ffffff 100%)',
            }}
          />
          <div className="absolute bottom-4 left-6 right-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {tour.seasonalPick && (
                <span className="rounded-full bg-[#14161a] px-3 py-1 font-s3-sans text-[11px] font-medium text-white">
                  Seasonal Pick
                </span>
              )}
              {tour.categories.map((cat) => (
                <span
                  key={cat}
                  className="rounded-full border border-[#14161a]/12 bg-white px-3 py-1 font-s3-sans text-[11px] font-medium text-[#14161a]"
                >
                  {cat}
                </span>
              ))}
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 font-mono-coord text-[11px] uppercase tracking-[0.12em] text-[#14161a]/80">
              <MapPin className="h-3 w-3 text-[#b45309]" />
              {tour.circuit}
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="px-6 sm:px-8 pb-8 pt-2">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-dashed border-[#14161a]/15 pb-5">
            <div>
              <h3 className="font-s3-sans text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#14161a]">
                {tour.title}
              </h3>
              <p className="font-s3-sans mt-1.5 text-sm leading-relaxed text-[#14161a]/70 max-w-xl">
                {tour.summary}
              </p>
            </div>
            <div className="shrink-0 text-left sm:text-right">
              <div className="font-s3-sans text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-[#14161a]">
                {formatInr(tour.priceInr)}
                <span className="text-xs font-medium text-[#14161a]/50 ml-1">/person</span>
              </div>
              <div className="mt-1 inline-flex items-center gap-3 font-mono-coord text-[11px] uppercase tracking-[0.14em] text-[#14161a]/60">
                <span>{tour.duration}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-[#b45309]" />
                  {tour.bestSeason}
                </span>
              </div>
            </div>
          </div>

          {/* Two Columns: Route Breakdown & Curated Highlights */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="font-mono-coord text-[10px] uppercase tracking-[0.22em] text-[#b45309] mb-3">
                SIGNATURE HIGHLIGHTS
              </div>
              <ul className="space-y-2.5">
                {tour.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2.5 text-[13.5px] leading-snug text-[#14161a]/80">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#fef3bd] text-[#14161a]">
                      <Check className="h-3 w-3" strokeWidth={2.4} />
                    </span>
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <div className="font-mono-coord text-[10px] uppercase tracking-[0.22em] text-[#b45309] mb-3">
                ROUTE FLOW
              </div>
              <div className="space-y-3">
                {tour.itinerary.map((stop) => (
                  <div
                    key={stop.day}
                    className="rounded-xl border border-[#14161a]/[0.08] bg-[#fafafa] px-3.5 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-coord text-[10px] font-medium uppercase tracking-[0.16em] text-[#b45309]">
                        {stop.day}
                      </span>
                      <span className="font-s3-sans text-xs font-semibold text-[#14161a]">
                        {stop.title}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#14161a]/65">
                      {stop.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#14161a]/10 pt-5">
            <span className="inline-flex items-center gap-2 text-xs text-[#14161a]/60">
              <Compass className="h-4 w-4 text-[#b45309]" />
              Private chauffeur, boutique stays &amp; vetted local guides included
            </span>
            <button
              type="button"
              onClick={() => {
                const title = tour.title;
                onClose();
                onRequestCustom?.(title);
              }}
              className="inline-flex items-center gap-2 rounded-full bg-[#14161a] px-6 py-3 font-s3-sans text-xs font-semibold text-white hover:bg-[#b45309] transition-colors cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Tailor This Itinerary
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CustomTourModalProps {
  open: boolean;
  initialTourTitle?: string;
  onClose: () => void;
}

export function CustomTourModal({
  open,
  initialTourTitle,
  onClose,
}: CustomTourModalProps) {
  const [region, setRegion] = useState(initialTourTitle || 'Golden Triangle + Rajasthan');
  const [days, setDays] = useState('7–10 Days');
  const [style, setStyle] = useState('Heritage & Luxury');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (initialTourTitle) setRegion(initialTourTitle);
    setSubmitted(false);
  }, [initialTourTitle, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Request a Custom India Tour"
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/55 backdrop-blur-md p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-[26px] border border-[#14161a]/10 bg-[#ffffff] p-6 sm:p-8 text-[#14161a] shadow-[0_32px_90px_rgba(0,0,0,0.28)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-[#14161a]/12 text-[#14161a]/70 hover:bg-[#14161a] hover:text-white transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {!submitted ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSubmitted(true);
            }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ffd9e6] px-3 py-1 font-s3-sans text-[11px] font-medium text-[#14161a]">
              <Sparkles className="h-3 w-3" />
              Bespoke India Planner
            </span>
            <h3 className="font-s3-sans mt-3 text-2xl font-semibold tracking-[-0.025em]">
              Craft Your Custom{' '}
              <span className="font-s3-display italic font-medium">India Journey</span>
            </h3>
            <p className="mt-1.5 text-sm text-[#14161a]/65">
              Tell us the regions and pacing you want — NavGenie builds a tailor-made route with private guides and boutique stays.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block font-mono-coord text-[10px] uppercase tracking-[0.2em] text-[#14161a]/60 mb-1.5">
                  Preferred Circuit / Destinations
                </label>
                <input
                  type="text"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  className="w-full rounded-xl border border-[#14161a]/15 bg-[#fafafa] px-4 py-2.5 text-sm text-[#14161a] focus:border-[#14161a] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono-coord text-[10px] uppercase tracking-[0.2em] text-[#14161a]/60 mb-1.5">
                    Duration
                  </label>
                  <select
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                    className="w-full rounded-xl border border-[#14161a]/15 bg-[#fafafa] px-3 py-2.5 text-sm text-[#14161a]"
                  >
                    <option>4–6 Days</option>
                    <option>7–10 Days</option>
                    <option>11–16 Days</option>
                    <option>3+ Weeks</option>
                  </select>
                </div>
                <div>
                  <label className="block font-mono-coord text-[10px] uppercase tracking-[0.2em] text-[#14161a]/60 mb-1.5">
                    Travel Style
                  </label>
                  <select
                    value={style}
                    onChange={(e) => setStyle(e.target.value)}
                    className="w-full rounded-xl border border-[#14161a]/15 bg-[#fafafa] px-3 py-2.5 text-sm text-[#14161a]"
                  >
                    <option>Heritage &amp; Luxury</option>
                    <option>Himalayan Expedition</option>
                    <option>Nature &amp; Wellness</option>
                    <option>Spiritual &amp; Culture</option>
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="mt-6 w-full rounded-full bg-[#14161a] py-3 font-s3-sans text-sm font-semibold text-white hover:bg-[#b45309] transition-colors cursor-pointer"
            >
              Generate Custom Brief
            </button>
          </form>
        ) : (
          <div className="py-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#fef3bd] text-[#14161a]">
              <Check className="h-6 w-6" strokeWidth={2.2} />
            </div>
            <h3 className="font-s3-sans mt-4 text-2xl font-semibold tracking-[-0.02em]">
              Brief Logged for{' '}
              <span className="font-s3-display italic font-medium">{region}</span>
            </h3>
            <p className="mt-2 text-sm text-[#14161a]/65 max-w-sm mx-auto">
              Prepared for a <strong>{days}</strong> <strong>{style}</strong> circuit. Our AI Companion in Section 5 will help refine daily pacing and stays next.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 rounded-full bg-[#14161a] px-7 py-2.5 text-xs font-semibold text-white hover:bg-[#b45309] transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
