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
  // Keep opening visually clean — fade out minimal controls smoothly as the window expands
  const uiOpacity = Math.max(0, Math.min(1, 1 - (progress - 0.56) / 0.16));
  const interactiveBtns = progress < 0.68;

  return (
    <section
      ref={sectionRef}
      id="section-opening"
      aria-label="NavGenie 3D Airplane Window Opening"
      className="relative z-30 h-[340vh] pointer-events-none"
    >
      <div
        className="sticky top-0 flex h-screen w-full flex-col justify-between px-6 py-7 sm:px-14 sm:py-11 pointer-events-none overflow-hidden"
        style={{ opacity: uiOpacity }}
      >
        {/* Minimal Top Bar with Transparent Logo + Accessible Skip Intro */}
        <div className="flex items-center justify-between">
          <img
            src="/images/navgenie-logo-white.png"
            alt="NavGenie"
            className="h-7 sm:h-8 w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] select-none"
          />

          <button
            type="button"
            onClick={onSkipToHero}
            aria-label="Skip intro"
            style={{ pointerEvents: interactiveBtns ? 'auto' : 'none' }}
            className="rounded-full border border-white/30 bg-[#14161a]/35 backdrop-blur-md px-4 py-1.5 font-mono-coord text-[10px] uppercase tracking-[0.2em] text-white/95 hover:bg-white hover:text-[#14161a] transition-colors cursor-pointer"
          >
            Skip Intro ↓
          </button>
        </div>

        {/* Minimal Scroll Cue */}
        <div className="flex items-end justify-end">
          <button
            type="button"
            onClick={onSkipToHero}
            aria-label="Scroll to explore"
            style={{ pointerEvents: interactiveBtns ? 'auto' : 'none' }}
            className="flex items-center gap-2.5 text-white/85 hover:text-white transition-colors cursor-pointer drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]"
          >
            <span className="hidden sm:inline font-mono-coord text-[10px] uppercase tracking-[0.24em]">
              Scroll to Fly
            </span>
            <span className="scroll-cue-anim flex h-8 w-8 items-center justify-center rounded-full border border-white/30 bg-[#14161a]/35 backdrop-blur-md">
              <ArrowDown className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
