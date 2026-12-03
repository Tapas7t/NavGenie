import { useEffect, useState } from 'react';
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
  const [cursor, setCursor] = useState<{ x: number; y: number; active: boolean }>({
    x: 0,
    y: 0,
    active: false,
  });

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)');
    if (!finePointer.matches) return;

    const onMove = (e: PointerEvent) => {
      setCursor({ x: e.clientX, y: e.clientY, active: true });
    };
    const onLeave = () => {
      setCursor((prev) => ({ ...prev, active: false }));
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const uiOpacity = Math.max(0, Math.min(1, 1 - (progress - 0.48) / 0.18));
  const explodeNorm = Math.max(0, Math.min(1, (progress - 0.03) / 0.63));
  const stageNum = Math.min(5, Math.floor(explodeNorm * 5 + 0.05));
  const interactiveBtns = progress < 0.66;

  const stageLabel =
    progress < 0.04
      ? cursor.active
        ? 'MOONLIGHT SPECULAR HIGHLIGHT'
        : 'ASSEMBLED // SANCTUM'
      : progress < 0.66
        ? `STAGE ${stageNum} / 5 // PIECE-BY-PIECE EXPLOSION`
        : 'CLOUD FLIGHT // HERO';

  return (
    <section
      ref={sectionRef}
      id="section-opening"
      aria-label="Opening Animation"
      className="relative z-30 h-[260vh] pointer-events-none"
    >
      <div
        className="sticky top-0 flex h-screen w-full flex-col justify-between px-6 py-7 sm:px-14 sm:py-11 pointer-events-none overflow-hidden"
        style={{ opacity: uiOpacity }}
      >
        {/* Subtle interactive reticle tracking pointer moonlight beam */}
        {cursor.active && progress < 0.72 && (
          <div
            className="hidden md:flex fixed left-0 top-0 z-20 items-center pointer-events-none transition-opacity duration-300"
            style={{
              transform: `translate3d(${cursor.x}px, ${cursor.y}px, 0)`,
              opacity: Math.max(0, 1 - progress / 0.72),
            }}
          >
            <div className="-translate-x-1/2 -translate-y-1/2 relative h-11 w-11 rounded-full border border-[#c8e0ff]/70 shadow-[0_0_24px_rgba(140,190,255,0.18)]" />
            <span className="ml-2 -translate-y-1/2 font-mono-coord text-[9px] uppercase tracking-[0.22em] text-white/65 whitespace-nowrap">
              {progress < 0.04 ? 'LIGHT BEAM ACTIVE' : `STAGE ${stageNum} / 5`}
            </span>
          </div>
        )}

        {/* Top Bar + Upper-Left Negative-Sky Identity (leaves dome, finial & minaret unobstructed) */}
        <div>
          <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono-coord uppercase tracking-[0.22em] text-white/60">
            <span>NAVGENIE // 01 &nbsp;·&nbsp; 27.1751° N, 78.0421° E // AGRA</span>
            <button
              type="button"
              onClick={onSkipToHero}
              style={{ pointerEvents: interactiveBtns ? 'auto' : 'none' }}
              className="rounded-full border border-white/20 bg-white/5 backdrop-blur-sm px-3.5 py-1.5 text-[10px] tracking-[0.18em] text-white/85 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
            >
              ENTER HERO ↓
            </button>
          </div>

          <div className="mt-5 sm:mt-7 max-w-lg text-left">
            <p className="font-mono-coord text-[9px] sm:text-[10px] uppercase tracking-[0.36em] text-[#f39419] mb-1.5">
              THE IMMERSIVE TRAVEL EXPERIENCE
            </p>
            <h1
              className="font-light uppercase tracking-[0.34em] text-white/95"
              style={{
                fontSize: 'clamp(22px, 3vw, 40px)',
                textShadow: '0 8px 32px rgba(0, 0, 0, 0.75)',
              }}
            >
              NAVGENIE
            </h1>
            <p className="mt-2 font-mono-coord text-[10px] uppercase tracking-[0.22em] text-white/45 hidden sm:block">
              Move cursor to illuminate &nbsp;·&nbsp; Scroll for 6-stage disassembly
            </p>
          </div>
        </div>

        {/* Bottom Telemetry & Scroll Cue */}
        <div className="flex items-end justify-between gap-4">
          <div className="font-mono-coord text-[10px] uppercase tracking-[0.2em] text-white/55">
            STATE // {stageLabel} · {Math.round(progress * 100)}%
          </div>

          <button
            type="button"
            onClick={onSkipToHero}
            style={{ pointerEvents: interactiveBtns ? 'auto' : 'none' }}
            className="flex items-center gap-3 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline font-mono-coord text-[10px] uppercase tracking-[0.26em]">
              Scroll to Disassemble &amp; Enter
            </span>
            <span className="scroll-cue-anim flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-black/35 backdrop-blur-sm">
              <ArrowDown className="h-3.5 w-3.5" />
            </span>
          </button>
        </div>
      </div>
    </section>
  );
}
