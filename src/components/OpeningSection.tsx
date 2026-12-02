import { ArrowDown } from 'lucide-react';

interface OpeningSectionProps {
  sectionRef: React.RefObject<HTMLElement | null>;
  progress: number;
  onSkipToHero: () => void;
}

export function OpeningSection({
  sectionRef,
  progress,
  onSkipToHero,
}: OpeningSectionProps) {
  const uiOpacity = Math.max(0, Math.min(1, 1 - (progress - 0.62) / 0.3));
  const stageLabel =
    progress < 0.08
      ? 'ASSEMBLED // SANCTUM'
      : progress < 0.7
        ? 'DECONSTRUCTING // EXPLODED VIEW'
        : 'ENTERING // HERO';

  return (
    <section
      ref={sectionRef}
      id="section-opening"
      aria-label="Opening Animation"
      className="relative h-[260vh]"
    >
      <div
        className="sticky top-0 flex h-screen w-full flex-col justify-between px-6 py-7 sm:px-12 sm:py-9 pointer-events-none"
        style={{ opacity: uiOpacity }}
      >
        {/* Top bar + upper sky brand title kept cleanly above the exploded dome finial */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono-coord uppercase tracking-[0.22em] text-white/65">
            <span>NAVGENIE // 01</span>
            <span className="hidden sm:inline">27.1751° N · 78.0421° E // AGRA, INDIA</span>
            <button
              type="button"
              onClick={onSkipToHero}
              className="pointer-events-auto rounded-full border border-white/20 bg-white/5 backdrop-blur-sm px-3 py-1 text-[10px] tracking-[0.18em] text-white/85 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
            >
              ENTER HERO ↓
            </button>
          </div>

          <div className="mx-auto flex flex-col items-center text-center">
            <p className="font-mono-coord text-[9px] sm:text-[10px] uppercase tracking-[0.38em] text-[#f39419] mb-1">
              THE IMMERSIVE TRAVEL EXPERIENCE
            </p>
            <h1
              className="font-light uppercase tracking-[0.34em] text-white/95 pl-[0.34em]"
              style={{
                fontSize: 'clamp(20px, 2.5vw, 34px)',
                textShadow: '0 6px 28px rgba(0, 0, 0, 0.8)',
              }}
            >
              NAVGENIE
            </h1>
          </div>
        </div>

        {/* Bottom Scroll Cue + Explode Progress Meter */}
        <div className="flex items-end justify-between">
          <div className="hidden sm:block font-mono-coord text-[10px] uppercase tracking-[0.2em] text-white/55">
            {stageLabel} · {Math.round(progress * 100)}%
          </div>

          <button
            type="button"
            onClick={onSkipToHero}
            className="pointer-events-auto mx-auto sm:mx-0 flex flex-col items-center gap-2 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <span className="font-mono-coord text-[10px] uppercase tracking-[0.26em]">
              Scroll to Explode &amp; Enter
            </span>
            <span className="scroll-cue-anim flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-black/30 backdrop-blur-sm">
              <ArrowDown className="h-3.5 w-3.5" />
            </span>
          </button>

          <div className="hidden sm:block font-mono-coord text-[10px] uppercase tracking-[0.2em] text-white/55">
            3D ARCHITECTURAL STUDY
          </div>
        </div>
      </div>
    </section>
  );
}
