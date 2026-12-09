import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Calendar,
  Check,
  Clock,
  Compass,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Users,
  X,
} from 'lucide-react';
import { IndiaTour, formatInr } from '../data/tours';
import { WHATSAPP_NUMBER } from './WhatsAppWidget';

interface TourDetailViewProps {
  tour: IndiaTour;
  onBackToTours: () => void;
  onBackHome: () => void;
  onReserve: (tourTitle: string) => void;
}

const STANDARD_EXCLUSIONS = [
  'Domestic & international airfare',
  'Comprehensive travel & medical insurance',
  'Personal expenses, laundry, and gratuities',
  'Camera fees & optional add-on excursions',
];

export function TourDetailView({
  tour,
  onBackToTours,
  onBackHome,
  onReserve,
}: TourDetailViewProps) {
  const [openDayIdx, setOpenDayIdx] = useState<number>(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setOpenDayIdx(0);
  }, [tour.id]);

  const openWhatsApp = () => {
    const msg = encodeURIComponent(
      `Hi NavGenie, I would like details and availability for "${tour.title}" (${tour.duration}).`
    );
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-[#ffffff] text-[#14161a]">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 h-[76px] flex items-center justify-between px-6 sm:px-12 bg-white/92 backdrop-blur-md border-b border-[#14161a]/[0.06]">
        <button
          type="button"
          onClick={onBackToTours}
          className="inline-flex items-center gap-2 rounded-full border border-[#14161a]/15 bg-white px-4 py-2 font-s3-sans text-xs font-medium text-[#14161a] hover:bg-[#14161a] hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All Tours</span>
        </button>

        <button
          type="button"
          onClick={onBackHome}
          aria-label="NavGenie Home"
          className="flex items-center cursor-pointer"
        >
          <img
            src="/images/navgenie-logo-navy.png"
            alt="NavGenie"
            className="h-7 w-auto object-contain"
          />
        </button>

        <button
          type="button"
          onClick={() => onReserve(tour.title)}
          className="hidden sm:inline-flex items-center gap-2 rounded-full bg-[#14161a] px-4 py-2 text-xs font-medium text-white hover:bg-[#c26d12] transition-colors cursor-pointer"
        >
          <span>Reserve Spot</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </button>
      </header>

      <main className="mx-auto max-w-[1280px] px-5 sm:px-10 pt-6 pb-24">
        {/* 1. Rounded Hero Banner */}
        <section className="relative h-[320px] sm:h-[420px] w-full overflow-hidden rounded-[26px] border border-[#14161a]/10 bg-[#14161a]">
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
                'linear-gradient(180deg, rgba(13,17,24,0.22) 0%, rgba(13,17,24,0.58) 55%, rgba(13,17,24,0.82) 100%)',
            }}
          />
          <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {tour.categories.map((cat) => (
                <span
                  key={cat}
                  className="rounded-full bg-white/95 px-3 py-1 font-s3-sans text-[11px] font-semibold text-[#14161a]"
                >
                  {cat}
                </span>
              ))}
              <span className="rounded-full border border-white/25 bg-black/35 px-3 py-1 font-mono-coord text-[11px] tracking-[0.12em] text-white/90 backdrop-blur-sm">
                {tour.duration}
              </span>
            </div>
            <h1
              className="font-s3-sans font-semibold tracking-[-0.035em] leading-[1.04]"
              style={{ fontSize: 'clamp(32px, 4.6vw, 58px)' }}
            >
              {tour.title}
            </h1>
            <p className="mt-2 font-mono-coord text-xs uppercase tracking-[0.18em] text-white/75">
              {tour.circuit}
            </p>
          </div>
        </section>

        {/* 2. Two-Column Itinerary Body + Sticky Booking Sidebar */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-10 lg:gap-12 items-start">
          {/* Left Column: Story, Day-by-Day Accordion, What's Covered */}
          <div className="space-y-12">
            {/* Editorial Overview */}
            <section>
              <h2 className="font-s3-sans text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#14161a]">
                Where the pace slows and India opens
              </h2>
              <p className="mt-4 font-s3-sans text-[15.5px] leading-[1.7] text-[#14161a]/75">
                {tour.summary} Carefully paced by NavGenie&apos;s regional specialists, every stay, transfer, and local encounter is arranged privately so each day unfolds without rush.
              </p>

              {/* Secondary Photo Card */}
              <div className="mt-6 h-[260px] sm:h-[340px] w-full overflow-hidden rounded-[22px] border border-[#14161a]/10 shadow-sm">
                <img
                  src={tour.image}
                  alt={`${tour.title} landscape`}
                  className="h-full w-full object-cover object-center scale-[1.02]"
                />
              </div>
            </section>

            {/* Day-by-Day Itinerary Accordion */}
            <section aria-label="Day-by-day itinerary">
              <div className="flex items-end justify-between gap-4 mb-5">
                <h2 className="font-s3-sans text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#14161a]">
                  Day-by-Day Itinerary
                </h2>
                <span className="font-mono-coord text-[11px] uppercase tracking-[0.14em] text-[#14161a]/45">
                  {tour.itinerary.length} Stages
                </span>
              </div>

              <div className="space-y-3">
                {tour.itinerary.map((stop, idx) => {
                  const isOpen = openDayIdx === idx;
                  return (
                    <div
                      key={`${stop.day}-${stop.title}`}
                      className={`rounded-2xl border transition-all duration-300 ${
                        isOpen
                          ? 'border-[#e7d67a] bg-[#fef6c4] shadow-[0_10px_28px_-10px_rgba(180,130,20,0.18)]'
                          : 'border-[#14161a]/10 bg-[#f8f9fb] hover:bg-[#f2f4f7]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setOpenDayIdx(isOpen ? -1 : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left cursor-pointer"
                      >
                        <span className="font-s3-sans text-[15px] sm:text-base font-semibold text-[#14161a]">
                          {stop.day} — {stop.title}
                        </span>
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
                            isOpen
                              ? 'bg-[#14161a] text-white'
                              : 'bg-transparent text-[#14161a]/70'
                          }`}
                        >
                          {isOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-4 w-4" />}
                        </span>
                      </button>

                      {isOpen && (
                        <div className="px-5 pb-5 pt-0.5">
                          <p className="font-s3-sans text-sm leading-relaxed text-[#14161a]/80">
                            {stop.detail}
                          </p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* What's Covered: Inclusions & Exclusions */}
            <section aria-label="What is covered" className="border-t border-[#14161a]/10 pt-10">
              <h2 className="font-s3-sans text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#14161a]">
                What&apos;s Covered
              </h2>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-s3-sans text-sm font-semibold text-[#14161a] mb-3">
                    Inclusions
                  </h3>
                  <ul className="space-y-2.5">
                    {tour.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[#14161a]/80"
                      >
                        <Check className="h-4 w-4 shrink-0 text-[#15803d] mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                    <li className="flex items-start gap-2.5 text-sm text-[#14161a]/80">
                      <Check className="h-4 w-4 shrink-0 text-[#15803d] mt-0.5" />
                      <span>Private chauffeur transfers &amp; 24/7 concierge desk</span>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-s3-sans text-sm font-semibold text-[#14161a] mb-3">
                    Exclusions
                  </h3>
                  <ul className="space-y-2.5">
                    {STANDARD_EXCLUSIONS.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[#14161a]/70"
                      >
                        <X className="h-4 w-4 shrink-0 text-[#dc2626] mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </section>
          </div>

          {/* Right Sticky Booking Sidebar */}
          <aside className="lg:sticky lg:top-[100px] rounded-[24px] border border-[#14161a]/12 bg-[#f8f9fb] overflow-hidden shadow-[0_20px_50px_-15px_rgba(13,17,24,0.12)]">
            {/* Dark Pricing Header */}
            <div className="bg-[#1e1f21] px-6 py-6 text-white">
              <p className="text-xs text-white/65">Starting from</p>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="font-s3-sans text-3xl sm:text-4xl font-semibold tracking-tight">
                  {formatInr(tour.priceInr)}
                </span>
                <span className="text-xs text-white/65">/person</span>
              </div>
            </div>

            {/* Metadata Rows */}
            <div className="p-6 space-y-5">
              <div className="space-y-3.5 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[#14161a]/55">
                    <Clock className="h-3.5 w-3.5" />
                    Duration
                  </span>
                  <span className="font-medium text-[#14161a]">{tour.duration}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[#14161a]/55">
                    <Calendar className="h-3.5 w-3.5" />
                    Best Season
                  </span>
                  <span className="font-medium text-[#14161a]">{tour.bestSeason}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[#14161a]/55">
                    <MapPin className="h-3.5 w-3.5" />
                    Circuit
                  </span>
                  <span className="font-medium text-[#14161a] text-right">{tour.circuit}</span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[#14161a]/55">
                    <Users className="h-3.5 w-3.5" />
                    Group Size
                  </span>
                  <span className="font-medium text-[#14161a]">Private / Max 10</span>
                </div>
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-[#14161a]/55 shrink-0">
                    <Compass className="h-3.5 w-3.5" />
                    Highlights
                  </span>
                  <span className="font-medium text-[#14161a] text-right text-xs leading-relaxed">
                    {tour.highlights.slice(0, 2).join(', ')}
                  </span>
                </div>
              </div>

              {/* Primary Reserve CTA */}
              <button
                type="button"
                onClick={() => onReserve(tour.title)}
                className="group flex w-full items-center justify-between rounded-full bg-gradient-to-b from-[#23262c] to-[#111317] pl-6 pr-2 py-2 font-s3-sans text-sm font-medium text-white shadow-[0_14px_30px_-6px_rgba(13,17,24,0.42),inset_0_1px_0_rgba(255,255,255,0.2)] hover:-translate-y-0.5 hover:from-[#c26d12] hover:to-[#9a5308] transition-all cursor-pointer"
              >
                <span>Reserve Your Spot</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#14161a] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>

              {/* Concierge Support Strip */}
              <div className="border-t border-[#14161a]/10 pt-4 text-center">
                <p className="text-[11px] font-medium text-[#14161a]/50 mb-3">
                  Need help deciding?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={openWhatsApp}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#39e56e] px-3 py-2 text-[11px] font-semibold text-[#06210e] shadow-sm hover:brightness-95 transition-all cursor-pointer"
                  >
                    <MessageCircle className="h-3.5 w-3.5 fill-current" />
                    <span>Chat on WhatsApp</span>
                  </button>
                  <a
                    href="tel:+918041209800"
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#14161a]/12 bg-white px-3 py-2 text-[11px] font-medium text-[#14161a] hover:border-[#14161a]/40 transition-colors"
                  >
                    <Phone className="h-3 w-3" />
                    <span>+91 (080) 4120</span>
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
