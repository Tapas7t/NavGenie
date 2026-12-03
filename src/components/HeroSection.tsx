import { useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpRight } from 'lucide-react';
import { HeroBillboard3D } from './HeroBillboard3D';

interface HeroSectionProps {
  revealProgress: number; // 0 -> 1 as Opening completes
  onDiscoverClick: () => void;
  onReplayOpening: () => void;
}

// Local Hero atmospheric video ("Misty Highlands") with 4K India fallback poster
const HERO_VIDEO_URL = '/videos/hero-misty-highlands.mp4';

export function HeroSection({
  revealProgress,
  onDiscoverClick,
  onReplayOpening,
}: HeroSectionProps) {
  const [videoReady, setVideoReady] = useState(false);

  const clamped = Math.max(0, Math.min(1, revealProgress));
  const contentTranslate = (1 - clamped) * 24;

  return (
    <section
      id="section-hero"
      aria-label="NavGenie Hero"
      className="relative z-10 -mt-[175vh] h-[200vh] w-full"
    >
      <div
        className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden px-6 pt-24 pb-6 sm:px-12 sm:pt-28 sm:pb-8"
        style={{
          opacity: clamped,
        }}
      >
        {/* Seamless Atmospheric Video + 4K Ladakh Fallback Layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <img
            src="/images/ladakh-4k.jpg"
            alt=""
            className="h-full w-full object-cover opacity-45 scale-[1.03]"
          />

          <video
            src={HERO_VIDEO_URL}
            poster="/images/ladakh-4k.jpg"
            autoPlay
            muted
            loop
            playsInline
            onLoadedData={() => setVideoReady(true)}
            className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
            style={{ opacity: videoReady ? 0.68 : 0 }}
          />

          {/* Top & bottom obsidian fades + lower-left dark anchor wash for foreground copy */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #07080c 0%, rgba(7,8,12,0.34) 24%, rgba(7,8,12,0.24) 64%, #07080c 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 22% 72%, rgba(7,8,12,0.78) 0%, rgba(7,8,12,0.12) 60%)',
            }}
          />
        </div>

        {/* Approach A: 3D Extruded Frosted Matte Stone Monolith Letters on Mountain Ridge */}
        <HeroBillboard3D revealProgress={clamped} />

        {/* Subtle foreground atmospheric mist band hugging the ridge letter bases */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-[36%] h-[28%] z-[3] opacity-55"
          style={{
            background:
              'radial-gradient(ellipse 68% 45% at 58% 55%, rgba(168, 178, 194, 0.16) 0%, rgba(120, 134, 152, 0.06) 45%, transparent 78%)',
          }}
        />

        {/* Top Spacer (leaves entire mountain billboard clear under Navbar) */}
        <div />

        {/* Foreground Bottom-Left Editorial Copy & CTAs */}
        <div
          className="relative z-10 max-w-xl mt-auto mb-6 sm:mb-8"
          style={{
            transform: `translate3d(0, ${contentTranslate.toFixed(1)}px, 0)`,
          }}
        >
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 backdrop-blur-md px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#f39419]" />
            <span className="font-mono-coord text-[10px] uppercase tracking-[0.22em] text-white/80">
              02 // India Spatial Travel
            </span>
          </div>

          <h2
            className="mt-4 font-display italic font-normal tracking-[-0.02em] leading-[1.02] text-[#f4d7c4]"
            style={{
              fontSize: 'clamp(36px, 5vw, 72px)',
              textShadow: '0 8px 28px rgba(0, 0, 0, 0.65)',
            }}
          >
            Beyond the ordinary
          </h2>

          <p className="mt-3.5 max-w-md text-sm sm:text-base leading-relaxed text-white/75">
            High Himalayan passes, carved Rajasthan sandstone, and monsoon coastlines — composed into one fluid 3D journey around how you move.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3.5">
            <button
              type="button"
              onClick={onDiscoverClick}
              className="group inline-flex items-center gap-3 rounded-full bg-[#f4f1ea] pl-6 pr-2 py-2 text-sm font-medium text-[#07080c] hover:bg-[#f39419] hover:text-white transition-colors cursor-pointer"
            >
              <span>Discover India</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#07080c] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={onReplayOpening}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 backdrop-blur-md px-5 py-3 text-xs font-medium text-white/85 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Replay Portal</span>
            </button>
          </div>
        </div>

        {/* Bottom Metadata Bar (comfortably inside fold) */}
        <div className="relative z-10 flex flex-col gap-2.5 sm:flex-row sm:items-end sm:justify-between border-t border-white/12 pt-4 text-[10px] sm:text-[11px] font-mono-coord uppercase tracking-[0.18em] text-white/55">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="text-white/80">Featured Terrains</span>
            <span>Ladakh · Spiti · Jaipur · Hampi · Kerala · Meghalaya</span>
          </div>

          <button
            type="button"
            onClick={onDiscoverClick}
            className="inline-flex items-center gap-2 text-white/75 hover:text-[#f39419] transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>03 // Discover Map</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
