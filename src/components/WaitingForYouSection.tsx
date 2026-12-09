import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { WHATSAPP_NUMBER } from './WhatsAppWidget';
import { CausticsBackground } from './CausticsBackground';

gsap.registerPlugin(ScrollTrigger);

interface WaitingForYouSectionProps {
  onStartPlanning: () => void;
  onActiveChange?: (active: boolean) => void;
}

export function WaitingForYouSection({
  onActiveChange,
}: WaitingForYouSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 90px',
      end: 'bottom 90px',
      onToggle: (self) => onActiveChange?.(self.isActive),
    });

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.wfy-float-plane',
        { x: -24, y: 10 },
        {
          x: 24,
          y: -12,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        }
      );
      gsap.fromTo(
        '.wfy-float-stack',
        { y: 22, rotate: -6 },
        {
          y: -22,
          rotate: -2,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        }
      );
      gsap.fromTo(
        '.wfy-float-stamp',
        { y: 18, rotate: -18 },
        {
          y: -16,
          rotate: -10,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.9,
          },
        }
      );
    }, el);

    return () => {
      st.kill();
      ctx.revert();
    };
  }, [onActiveChange]);

  return (
    <section
      ref={sectionRef}
      id="section-waiting"
      aria-label="All of India is Waiting For You"
      className="relative isolate z-30 bg-[#f4f5f8] text-[#14161a] py-24 sm:py-32 lg:py-36 overflow-hidden"
    >
      {/* Matching Studio Alabaster & Warm Sunlit Off-White Caustics Background */}
      <CausticsBackground className="absolute inset-0 -z-10 pointer-events-none" />
      <div
        className="absolute inset-x-0 top-0 h-24 -z-10 pointer-events-none bg-gradient-to-b from-[#f4f5f8] to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-24 -z-10 pointer-events-none bg-gradient-to-t from-[#f4f5f8] to-transparent"
        aria-hidden="true"
      />

      {/* Dotted Flight Path SVG sweeping behind typography */}
      <svg
        viewBox="0 0 1440 620"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M 120 155 C 295 190, 325 270, 445 205 C 570 135, 515 70, 625 90 C 760 115, 795 320, 865 360 C 960 415, 925 245, 1020 265 C 1135 290, 1140 500, 1295 455"
          stroke="#14161a"
          strokeOpacity="0.22"
          strokeWidth="1.6"
          strokeDasharray="4 6"
          strokeLinecap="round"
        />
      </svg>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto max-w-[1320px] px-6 sm:px-12 lg:px-16">
        {/* Left Floating Airplane */}
        <div
          className="wfy-float-plane hidden md:block absolute left-8 lg:left-16 top-10 lg:top-14 pointer-events-none select-none"
          aria-hidden="true"
        >
          <svg width="118" height="62" viewBox="0 0 120 64" fill="none">
            <path
              d="M14 26 C32 22, 68 25, 96 32 L112 18 L116 20 L106 37 C110 40, 109 45, 102 45 C76 45, 38 40, 12 33 C6 31, 7 27, 14 26 Z"
              fill="#FFFFFF"
              stroke="#14161a"
              strokeOpacity="0.16"
              strokeWidth="1.5"
            />
            <path d="M52 38 L38 54 L48 54 L66 40 Z" fill="#E4E7EE" />
            <path d="M98 30 L108 20 L111 22 L104 33 Z" fill="#f39419" />
            <circle cx="34" cy="31" r="2.2" fill="#4f6d9a" opacity="0.65" />
            <circle cx="44" cy="32.5" r="2.2" fill="#4f6d9a" opacity="0.65" />
            <circle cx="54" cy="34" r="2.2" fill="#4f6d9a" opacity="0.65" />
            <circle cx="64" cy="35.5" r="2.2" fill="#4f6d9a" opacity="0.65" />
          </svg>
        </div>

        {/* Bottom-Left India Passport Stamp */}
        <div
          className="wfy-float-stamp hidden sm:flex absolute left-6 lg:left-14 bottom-2 sm:bottom-6 pointer-events-none select-none"
          aria-hidden="true"
        >
          <div className="relative flex h-28 w-44 flex-col justify-between rounded-xl border-2 border-dashed border-[#4e7a51]/65 bg-white/75 px-4 py-3 text-[#4e7a51] shadow-[0_10px_28px_rgba(20,22,26,0.06)] backdrop-blur-xs">
            <div className="flex items-center justify-between font-mono-coord text-[9px] tracking-[0.2em] uppercase">
              <span>27.17° N · 78.04° E</span>
              <span>DEL · IXL</span>
            </div>
            <div className="font-s3-sans text-xl font-bold tracking-[0.14em] uppercase">
              INDIA
            </div>
            <div className="flex items-center justify-between font-mono-coord text-[8.5px] tracking-[0.18em] uppercase opacity-80">
              <span>AGRA · LADAKH</span>
              <span>ENTRY PERMITTED</span>
            </div>
          </div>
        </div>

        {/* Right Fanned 4K India Photo Stack */}
        <div
          className="wfy-float-stack hidden lg:block absolute right-10 xl:right-16 top-14 pointer-events-none select-none"
          aria-hidden="true"
        >
          <div className="relative h-[168px] w-[240px]">
            <div className="absolute inset-0 -rotate-6 rounded-2xl border-4 border-white bg-[#d9e5f0] overflow-hidden shadow-[0_14px_34px_rgba(20,22,26,0.12)]">
              <img
                src="/images/kerala-4k.jpg"
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute inset-0 rotate-6 translate-x-2 translate-y-1 rounded-2xl border-4 border-white bg-[#f3e5d8] overflow-hidden shadow-[0_14px_34px_rgba(20,22,26,0.12)]">
              <img
                src="/images/jaipur-4k.jpg"
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
            <div className="relative h-full w-full rotate-2 rounded-2xl border-4 border-white bg-white overflow-hidden shadow-[0_20px_48px_rgba(20,22,26,0.16)]">
              <img
                src="/images/taj-sunrise-4k.jpg"
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Bottom-Right Red Destination Flag Pin */}
        <div
          className="hidden md:flex flex-col items-center absolute right-12 lg:right-20 bottom-10 pointer-events-none select-none"
          aria-hidden="true"
        >
          <svg width="42" height="54" viewBox="0 0 42 54" fill="none">
            <path d="M18 10 L36 14 L22 22 L18 10 Z" fill="#e11d48" />
            <line x1="18" y1="8" x2="10" y2="44" stroke="#14161a" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="10" cy="46" r="4" fill="#14161a" />
          </svg>
        </div>

        {/* Center Editorial Headline + Tilted Pill CTA */}
        <div className="relative mx-auto flex max-w-4xl flex-col items-center text-center">
          <h2
            className="font-s3-sans font-semibold tracking-[-0.04em] leading-[0.98] text-[#14161a]"
            style={{ fontSize: 'clamp(44px, 7.6vw, 108px)' }}
          >
            <span className="block">
              Every C
              <span
                className="mx-0.5 inline-flex h-[0.72em] w-[0.72em] items-center justify-center rounded-full border-2 border-[#14161a] bg-gradient-to-br from-[#38bdf8] via-[#22c55e] to-[#f39419] align-middle shadow-[0_6px_16px_rgba(20,22,26,0.16)]"
                aria-hidden="true"
              >
                <span className="h-[34%] w-[34%] rounded-full bg-white/90" />
              </span>
              rner
            </span>
            <span className="block mt-1">of India</span>
            <span className="block mt-1">
              is <span className="font-s3-display italic font-medium">Waiting</span> For
            </span>
            <span className="block mt-1">You</span>
          </h2>

          {/* Tilted Pill CTA — Direct WhatsApp Concierge */}
          <div className="mt-7 sm:mt-9">
            <button
              type="button"
              onClick={() => {
                const msg = encodeURIComponent(
                  'Hi NavGenie, I would like to start planning my India journey.'
                );
                window.open(
                  `https://wa.me/${WHATSAPP_NUMBER}?text=${msg}`,
                  '_blank',
                  'noopener,noreferrer'
                );
              }}
              className="group inline-flex items-center gap-4 rounded-full border border-[#f39419]/30 bg-[#fde8e8] hover:bg-[#14161a] px-7 sm:px-9 py-3.5 sm:py-4 text-[#14161a] hover:text-white shadow-[0_14px_34px_rgba(20,22,26,0.08)] transition-all duration-300 -rotate-2 hover:rotate-0 cursor-pointer"
            >
              <span className="font-s3-sans text-base sm:text-xl font-medium tracking-tight">
                Start Planning
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#14161a]/25 group-hover:border-white/30 bg-white/70 group-hover:bg-white text-[#14161a] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>
          </div>

          {/* Mobile Photo Strip Preview (shown cleanly below CTA on narrow screens) */}
          <div className="mt-10 grid grid-cols-3 gap-3 w-full max-w-sm lg:hidden">
            {[
              { src: '/images/taj-sunrise-4k.jpg', label: 'Agra' },
              { src: '/images/jaipur-4k.jpg', label: 'Jaipur' },
              { src: '/images/kerala-4k.jpg', label: 'Kerala' },
            ].map((card) => (
              <div
                key={card.label}
                className="overflow-hidden rounded-xl border-2 border-white shadow-[0_8px_20px_rgba(20,22,26,0.1)]"
              >
                <img
                  src={card.src}
                  alt={card.label}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
