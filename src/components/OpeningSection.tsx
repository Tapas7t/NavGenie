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
  const uiOpacity = Math.max(0, Math.min(1, 1 - (progress - 0.42) / 0.36));
  const titleScale = 1 + progress * 0.12;
  const titleBlur = Math.max(0, (progress - 0.42) * 12);

  return (
    <section
      ref={sectionRef}
      id="section-opening"
      aria-label="Opening Animation"
      className="relative h-[220vh]"
    >
      <div
        className="sticky top-0 flex h-screen w-full flex-col justify-between px-6 py-7 sm:px-12 sm:py-9 pointer-events-none"
        style={{ opacity: uiOpacity }}
      >
        <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono-coord uppercase tracking-[0.22em] text-white/60">
          <span>NAVGENIE // 01</span>
          <span className="hidden sm:inline">21.8° N · 81.8° E // INDIA</span>
          <button
            type="button"
            onClick={onSkipToHero}
            className="pointer-events-auto rounded-full border border-white/20 bg-white/5 px-3 py-1 text-[10px] tracking-[0.18em] text-white/80 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
          >
            ENTER HERO ↓
          </button>
        </div>

        <div
          className="mx-auto flex flex-col items-center text-center"
          style={{
            transform: `scale(${titleScale.toFixed(4)})`,
            filter: titleBlur > 0.2 ? `blur(${titleBlur.toFixed(1)}px)` : 'none',
          }}
        >
          <p className="font-mono-coord text-[10px] sm:text-[11px] uppercase tracking-[0.38em] text-[#f39419]/95 mb-3">
            THE IMMERSIVE TRAVEL EXPERIENCE
          </p>
          <h1
            className="font-light uppercase tracking-[0.32em] text-white/95 pl-[0.32em]"
            style={{
              fontSize: 'clamp(28px, 4.4vw, 60px)',
              textShadow: '0 8px 40px rgba(0, 0, 0, 0.75)',
            }}
          >
            NAVGENIE
          </h1>
          <p className="mt-3 max-w-xs text-xs tracking-wide text-white/60">
            Scroll downward to part the gallery
          </p>
        </div>

        <div className="flex items-end justify-between">
          <div className="hidden sm:block font-mono-coord text-[10px] uppercase tracking-[0.2em] text-white/45">
            PORTAL // {Math.round(progress * 100)}%
          </div>

          <button
            type="button"
            onClick={onSkipToHero}
            className="pointer-events-auto mx-auto sm:mx-0 flex flex-col items-center gap-2 text-white/70 hover:text-white transition-colors cursor-pointer"
          >
            <span className="font-mono-coord text-[10px] uppercase tracking-[0.26em]">
              Scroll Down
            </span>
            <span className="scroll-cue-anim flex h-7 w-7 items-center justify-center rounded-full border border-white/25">
              <ArrowDown className="h-3.5 w-3.5" />
            </span>
          </button>

          <div className="hidden sm:block font-mono-coord text-[10px] uppercase tracking-[0.2em] text-white/45">
            3D WEBGL // INDIA
          </div>
        </div>
      </div>
    </section>
  );
}
