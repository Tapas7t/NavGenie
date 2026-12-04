import { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from 'lucide-react';
import { CausticsBackground } from './CausticsBackground';

gsap.registerPlugin(ScrollTrigger);

interface JourneyNumbersSectionProps {
  onActiveChange?: (active: boolean) => void;
}

const FLOATING_AVATARS = [
  {
    src: '/images/avatars/traveller-1.webp',
    alt: 'Smiling woman traveller in sunlight',
    posClass: 'hidden md:block left-[10%] lg:left-[12%] top-[14%] h-14 w-14',
    delay: '0s',
  },
  {
    src: '/images/avatars/traveller-2.webp',
    alt: 'Male traveller in casual knitwear',
    posClass: 'hidden md:block right-[15%] lg:right-[17%] top-[23%] h-14 w-14',
    delay: '0.8s',
  },
  {
    src: '/images/avatars/traveller-3.webp',
    alt: 'Woman traveller with round sunglasses',
    posClass: 'hidden md:block left-[7%] lg:left-[9%] top-[46%] h-13 w-13',
    delay: '1.4s',
  },
  {
    src: '/images/avatars/traveller-4.webp',
    alt: 'Traveller outdoors against mountain light',
    posClass: 'hidden md:block right-[10%] lg:right-[12%] top-[49%] h-14 w-14',
    delay: '0.4s',
  },
];

const SECONDARY_METRICS = [
  {
    key: 'packages' as const,
    suffix: '+',
    label: 'Unique Tour Packages',
    pillBg: 'bg-[#fde2ef]',
    tiltClass: '-rotate-[5deg]',
    desc: 'From budget adventures to private luxury escapes',
  },
  {
    key: 'years' as const,
    suffix: '+',
    label: 'Years of Experience',
    pillBg: 'bg-[#fce3d2]',
    tiltClass: '-rotate-[3deg]',
    desc: 'Perfecting meaningful India journeys since 2009',
  },
  {
    key: 'repeatRate' as const,
    suffix: '%',
    label: 'Repeat Booking Rate',
    pillBg: 'bg-[#dbeeff]',
    tiltClass: '-rotate-[3deg]',
    desc: 'Most travellers come back to plan their next trip',
  },
];

/** Subtle halftone dotted globe dome rising behind the bottom three metrics. */
function DottedGlobeArc() {
  const dots = useMemo(() => {
    const pts: { cx: number; cy: number; r: number; o: number }[] = [];
    const step = 11;
    const cx0 = 500;
    const cy0 = 490;
    const radius = 460;

    for (let y = 30; y <= 460; y += step) {
      for (let x = 40; x <= 960; x += step) {
        const dx = x - cx0;
        const dy = y - cy0;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist > radius) continue;

        // Deterministic continent-like halftone cluster mask so it reads like a globe
        const nx = dx / radius;
        const ny = dy / radius;
        const wave =
          Math.sin(nx * 5.2 + ny * 2.8) * 0.45 +
          Math.cos(nx * 9.5 - ny * 6.4) * 0.35 +
          Math.sin((nx + ny) * 14.0) * 0.2;
        if (wave < -0.18) continue;

        const rimFade = Math.max(0.24, 1 - (dist / radius) * 0.45);
        const verticalFade = Math.max(0.12, 1 - Math.max(0, (y - 160) / 310));
        pts.push({
          cx: x,
          cy: y,
          r: wave > 0.25 ? 2.5 : 1.8,
          o: Number((rimFade * verticalFade * 0.68).toFixed(3)),
        });
      }
    }
    return pts;
  }, []);

  return (
    <svg
      viewBox="0 0 1000 470"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 mx-auto w-full max-w-[1040px] select-none"
    >
      {dots.map((d, idx) => (
        <circle key={idx} cx={d.cx} cy={d.cy} r={d.r} fill="#8c7a5b" fillOpacity={d.o} />
      ))}
    </svg>
  );
}

export function JourneyNumbersSection({ onActiveChange }: JourneyNumbersSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const hasAnimatedRef = useRef(false);

  const [counts, setCounts] = useState({
    travellers: 12000,
    packages: 60,
    years: 15,
    repeatRate: 98,
  });

  // Sync light-theme Navbar cleanly while Section 6 is under the header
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

  // Smooth scroll-triggered count-up (respects prefers-reduced-motion)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || hasAnimatedRef.current) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;

    const state = { travellers: 0, packages: 0, years: 0, repeatRate: 0 };
    let tween: gsap.core.Tween | null = null;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        hasAnimatedRef.current = true;
        observer.disconnect();
        setCounts({ ...state });
        tween = gsap.to(state, {
          travellers: 12000,
          packages: 60,
          years: 15,
          repeatRate: 98,
          duration: 1.65,
          ease: 'power2.out',
          onUpdate: () => {
            setCounts({
              travellers: Math.round(state.travellers),
              packages: Math.round(state.packages),
              years: Math.round(state.years),
              repeatRate: Math.round(state.repeatRate),
            });
          },
        });
      },
      { threshold: 0.28 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      tween?.kill();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="section-numbers"
      aria-label="Our Journey In Numbers"
      className="relative isolate z-30 bg-[#f4f5f8] text-[#14161a] pt-24 sm:pt-28 pb-24 sm:pb-32 overflow-x-clip"
    >
      {/* Matching Section 4 & 5 Studio Alabaster & Warm Sunlit Off-White Caustics */}
      <CausticsBackground className="absolute inset-0 -z-10 pointer-events-none" />
      <div
        className="absolute inset-x-0 top-0 h-24 -z-10 pointer-events-none bg-gradient-to-b from-[#f4f5f8]/85 via-[#f4f5f8]/40 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-24 -z-10 pointer-events-none bg-gradient-to-t from-[#f4f5f8] to-transparent"
        aria-hidden="true"
      />

      {/* Subtle Dotted Globe Arc Behind Lower Metrics */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 overflow-hidden">
        <DottedGlobeArc />
      </div>

      {/* 4 Floating Circular Traveller Portraits */}
      <div className="pointer-events-none absolute inset-0 mx-auto max-w-[1360px]">
        {FLOATING_AVATARS.map((av) => (
          <div
            key={av.src}
            style={{ animationDelay: av.delay }}
            className={`absolute overflow-hidden rounded-full border-2 border-white bg-[#e8e5dd] shadow-[0_12px_28px_rgba(20,22,26,0.16)] ${av.posClass}`}
          >
            <img
              src={av.src}
              alt={av.alt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </div>
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-[1200px] px-6 sm:px-12 text-center">
        {/* Top Eyebrow Pill (block-level wrapper so 12,000+ always stacks cleanly below) */}
        <div className="flex justify-center mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#14161a]/12 bg-white/90 px-4 py-1.5 backdrop-blur-sm shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
            <Sparkles className="h-3.5 w-3.5 text-[#f39419]" strokeWidth={1.8} />
            <span className="font-s3-sans text-xs font-medium text-[#14161a]/80">
              Our Journey In Numbers
            </span>
            <Sparkles className="h-3.5 w-3.5 text-[#f39419]" strokeWidth={1.8} />
          </div>
        </div>

        {/* Hero 12,000+ Counter + Tilted "Happy Travellers" Sticker Pill */}
        <div className="relative mx-auto inline-flex items-center justify-center mb-16 sm:mb-24">
          <p
            className="font-s3-sans font-bold tracking-[-0.045em] leading-[0.94] text-[#14161a] tabular-nums select-none"
            style={{ fontSize: 'clamp(64px, 12.5vw, 172px)' }}
          >
            {counts.travellers.toLocaleString('en-US')}+
          </p>
          <span
            className="absolute -right-2 sm:-right-8 -top-3 sm:top-1 rotate-[12deg] rounded-full border border-[#14161a]/10 bg-white px-3.5 sm:px-5 py-1.5 font-s3-sans text-xs sm:text-base font-medium text-[#14161a] shadow-[0_10px_26px_rgba(20,22,26,0.10)] whitespace-nowrap"
          >
            Happy Travellers
          </span>
        </div>

        {/* Bottom 3-Column Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 sm:gap-10 lg:gap-14 pt-2">
          {SECONDARY_METRICS.map((metric) => (
            <div key={metric.key} className="flex flex-col items-center">
              <div className="relative inline-flex flex-col items-center">
                <p
                  className="font-s3-display italic font-medium tracking-[-0.025em] leading-[1.02] text-[#14161a] tabular-nums"
                  style={{ fontSize: 'clamp(52px, 6.2vw, 84px)' }}
                >
                  {counts[metric.key]}
                  {metric.suffix}
                </p>
                <span
                  className={`mt-1 inline-block rounded-full border border-[#14161a]/8 px-3.5 py-1 font-s3-sans text-[11.5px] sm:text-xs font-medium text-[#14161a] shadow-[0_6px_16px_rgba(20,22,26,0.06)] ${metric.pillBg} ${metric.tiltClass}`}
                >
                  {metric.label}
                </span>
              </div>

              <p className="font-s3-sans mt-5 max-w-[240px] text-[13.5px] sm:text-[14.5px] leading-[1.55] text-[#14161a]/70">
                {metric.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
