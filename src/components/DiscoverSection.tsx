import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, Calendar, Clock, Compass, Mountain, X } from 'lucide-react';
import { FLAGSHIP_DESTINATIONS, IndiaDestination } from '../data/destinations';

gsap.registerPlugin(ScrollTrigger);

interface DiscoverSectionProps {
  onScrollToProgress?: (targetY: number) => void;
}

const CURTAIN_COLS = [
  { delay: 0.08, span: 0.14 },
  { delay: 0.14, span: 0.14 },
  { delay: 0.10, span: 0.14 },
  { delay: 0.17, span: 0.14 },
  { delay: 0.12, span: 0.14 },
];

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

export function DiscoverSection({ onScrollToProgress }: DiscoverSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [progress, setProgress] = useState(0);
  const [selected, setSelected] = useState<IndiaDestination | null>(null);
  const [dims, setDims] = useState({ stageW: 1440, trackW: 4800 });

  useLayoutEffect(() => {
    const measure = () => {
      const stageW = stageRef.current?.clientWidth || window.innerWidth || 1440;
      const trackW = trackRef.current?.scrollWidth || stageW * 3.4;
      setDims({ stageW, trackW });
    };
    measure();
    window.addEventListener('resize', measure, { passive: true });
    return () => window.removeEventListener('resize', measure);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        setProgress(self.progress);
      },
    });

    return () => st.kill();
  }, []);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  // Phase curves:
  // 0.00 -> 0.12: Opener centered display ("DISCOVER ADVENTURES THAT FIT YOU")
  // 0.08 -> 0.31: 5 staggered vertical textured curtains wipe upward revealing aerial mineral canvas
  // 0.20 -> 0.94: Cards scroll smoothly from right -> left across center screen
  const curtainDone = progress >= 0.31;
  const openerOpacity = 1 - smoothstep(0.14, 0.27, progress);
  const openerScale = 1 + smoothstep(0.0, 0.25, progress) * 0.05;

  const trackT = smoothstep(0.2, 0.94, progress);
  const startX = dims.stageW * 0.72;
  const endX = -(dims.trackW - dims.stageW * 0.64);
  const trackX = startX + (endX - startX) * trackT;
  const cardsVisible = progress > 0.16;

  const activeIndex = Math.min(
    FLAGSHIP_DESTINATIONS.length - 1,
    Math.max(0, Math.floor(trackT * FLAGSHIP_DESTINATIONS.length))
  );

  const jumpToCard = (idx: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const totalScroll = Math.max(1, el.offsetHeight - window.innerHeight);
    const cardTargetFrac = (idx + 0.5) / FLAGSHIP_DESTINATIONS.length;
    const targetP = 0.2 + cardTargetFrac * 0.74;
    const targetY = el.offsetTop + targetP * totalScroll;
    if (onScrollToProgress) {
      onScrollToProgress(targetY);
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="section-discover"
      aria-label="Discover India Expeditions"
      className="relative z-30 bg-[#07080c] md:h-[500vh]"
    >
      {/* ─── DESKTOP PINNED 3-BEAT WHITE DESERT-INSPIRED STAGE ─── */}
      <div
        ref={stageRef}
        className="hidden md:block sticky top-0 h-screen w-full overflow-hidden bg-[#07080c]"
      >
        {/* Base Aerial Cracked Mineral Slate Canvas (revealed once curtains complete at p >= 0.31) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 transition-opacity duration-300"
          style={{ opacity: curtainDone ? 1 : 0 }}
        >
          <img
            src="/images/himalayan-aerial-slate.jpg"
            alt=""
            className="h-full w-full object-cover"
            style={{
              transform: `scale(${(1.0 + trackT * 0.06).toFixed(4)})`,
              transformOrigin: 'center center',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 50%, rgba(7,8,12,0.12) 0%, rgba(7,8,12,0.58) 100%)',
            }}
          />
        </div>

        {/* Beat 1: Centered Display Opener ("DISCOVER ADVENTURES THAT FIT YOU") */}
        {openerOpacity > 0.01 && (
          <div
            className="absolute inset-0 z-10 flex items-center justify-center px-10"
            style={{ opacity: openerOpacity }}
          >
            <img
              src="/images/spiti-4k.jpg"
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-55"
              style={{ transform: `scale(${openerScale.toFixed(4)})` }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, #07080c 0%, rgba(7,8,12,0.42) 32%, rgba(7,8,12,0.48) 72%, #07080c 100%)',
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(ellipse at 50% 48%, rgba(7,8,12,0.65) 0%, rgba(7,8,12,0.15) 68%)',
              }}
            />

            <div className="relative z-10 mx-auto flex max-w-6xl w-full flex-col items-center text-center">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/40 backdrop-blur-md px-4 py-1.5 mb-5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#f39419]" />
                <span className="font-mono-coord text-[10px] uppercase tracking-[0.28em] text-[#f4d7c4]">
                  03 // INDIA EXPEDITIONS
                </span>
              </div>

              <h2
                className="font-display font-normal uppercase tracking-[0.03em] leading-[0.94] text-white max-w-5xl"
                style={{
                  fontSize: 'clamp(42px, 5.4vw, 82px)',
                  textShadow: '0 10px 40px rgba(0, 0, 0, 0.72)',
                }}
              >
                Discover Adventures
                <span className="block italic text-[#f4d7c4] font-normal mt-1">
                  That Fit You
                </span>
              </h2>

              <div className="mt-7 max-w-md text-center">
                <p className="text-sm sm:text-[15px] leading-relaxed text-white/80">
                  From high Himalayan cold deserts to sandstone fortresses and monsoon lagoons—scroll to glide through eight flagship Indian journeys.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Beat 2: 5 Staggered Vertical Texture Strip Curtains Rising Into Place */}
        {!curtainDone && progress > 0.06 && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 flex"
          >
            {CURTAIN_COLS.map((col, idx) => {
              const colT = smoothstep(col.delay, col.delay + col.span, progress);
              const ty = (1 - colT) * 100;
              return (
                <div
                  key={idx}
                  className="relative h-full w-1/5 overflow-hidden border-r border-white/[0.04] last:border-r-0"
                  style={{
                    transform: `translate3d(0, ${ty.toFixed(2)}%, 0)`,
                  }}
                >
                  <img
                    src="/images/himalayan-aerial-slate.jpg"
                    alt=""
                    className="h-full max-w-none object-cover"
                    style={{
                      width: '500%',
                      transform: `translate3d(-${idx * 20}%, 0, 0)`,
                    }}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Beat 3: Right-to-Left Horizontal Expedition Cards Ribbon */}
        <div
          className="relative z-30 flex h-full w-full items-center pointer-events-none"
          style={{
            opacity: cardsVisible ? 1 : 0,
          }}
        >
          <div
            ref={trackRef}
            className="flex items-center gap-12 lg:gap-16 pl-4 pr-20 will-change-transform"
            style={{
              transform: `translate3d(${trackX.toFixed(1)}px, -1vh, 0)`,
            }}
          >
            {FLAGSHIP_DESTINATIONS.map((dest) => (
              <article
                key={dest.id}
                onClick={() => setSelected(dest)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelected(dest);
                  }
                }}
                aria-label={`Explore ${dest.name}`}
                className="group pointer-events-auto relative w-[46vw] lg:w-[42vw] max-w-[650px] shrink-0 cursor-pointer rounded-[2px] border border-white/18 bg-white/[0.07] p-3 lg:p-3.5 backdrop-blur-md shadow-[0_32px_90px_rgba(0,0,0,0.72)] transition-transform duration-500 hover:-translate-y-1.5"
              >
                <div className="relative h-[60vh] min-h-[410px] max-h-[590px] w-full overflow-hidden bg-[#0a0d13]">
                  <img
                    src={dest.image}
                    alt={`${dest.name} — ${dest.region}`}
                    loading="eager"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.045]"
                  />

                  {/* Top & bottom scrim for ultra-crisp centered white Serif legibility */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(7,8,12,0.74) 0%, rgba(7,8,12,0.28) 32%, rgba(7,8,12,0.06) 56%, rgba(7,8,12,0.74) 100%)',
                    }}
                  />

                  {/* Card Inner Editorial Typography */}
                  <div className="relative z-10 flex h-full flex-col items-center justify-between px-6 py-7 lg:px-10 lg:py-8 text-center">
                    <div className="max-w-md">
                      <h3
                        className="font-display font-normal uppercase tracking-[0.06em] text-white"
                        style={{
                          fontSize: 'clamp(28px, 3vw, 44px)',
                          textShadow: '0 4px 20px rgba(0, 0, 0, 0.55)',
                        }}
                      >
                        {dest.name}
                      </h3>
                      <p className="mt-2.5 text-xs lg:text-[13px] leading-relaxed text-white/85">
                        {dest.tagline}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1.5 font-mono-coord text-[11px] uppercase tracking-[0.2em] text-white/75 transition-all duration-300 group-hover:text-[#f39419] group-hover:gap-2.5">
                        <span>Learn More</span>
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>

                    <div className="font-mono-coord text-[11px] tracking-[0.16em] text-white/90">
                      {dest.dmsCoords}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom Index Telemetry & Quick Destination Selector */}
        {progress > 0.24 && (
          <div className="absolute inset-x-0 bottom-5 z-40 flex items-center justify-between px-10 pointer-events-none">
            <div className="font-mono-coord text-[10px] uppercase tracking-[0.22em] text-white/60">
              {String(activeIndex + 1).padStart(2, '0')} / {String(FLAGSHIP_DESTINATIONS.length).padStart(2, '0')} · {FLAGSHIP_DESTINATIONS[activeIndex].name}
            </div>

            <div className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/12 bg-black/45 px-2.5 py-1.5 backdrop-blur-md">
              {FLAGSHIP_DESTINATIONS.map((dest, idx) => (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => jumpToCard(idx)}
                  aria-label={`Jump to ${dest.name}`}
                  className={`rounded-full px-2.5 py-1 font-mono-coord text-[9px] uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                    idx === activeIndex
                      ? 'bg-[#f4f1ea] text-[#07080c] font-semibold'
                      : 'text-white/55 hover:text-white'
                  }`}
                >
                  {dest.name.split(' ')[0]}
                </button>
              ))}
            </div>

            <div className="font-mono-coord text-[10px] uppercase tracking-[0.22em] text-white/50">
              CLICK CARD FOR DOSSIER
            </div>
          </div>
        )}
      </div>

      {/* ─── MOBILE CLEAN SWIPEABLE FALLBACK (< 768px) ─── */}
      <div
        className="block md:hidden relative py-20 px-5"
        style={{
          backgroundImage: `linear-gradient(180deg, #07080c 0%, rgba(7,8,12,0.55) 14%, rgba(7,8,12,0.55) 86%, #07080c 100%), url(/images/himalayan-aerial-slate.jpg)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="text-center mb-10">
          <span className="font-mono-coord text-[10px] uppercase tracking-[0.28em] text-[#f39419]">
            03 // INDIA EXPEDITIONS
          </span>
          <h2 className="font-display mt-3 text-4xl uppercase leading-[0.98] text-white">
            Discover Adventures
            <span className="block italic text-[#f4d7c4] mt-1">That Fit You</span>
          </h2>
          <p className="mt-3 text-xs leading-relaxed text-white/75 max-w-sm mx-auto">
            Swipe sideways to preview all 8 flagship journeys across India, or tap any destination for the expedition dossier.
          </p>
        </div>

        <div className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 -mx-5 px-5">
          {FLAGSHIP_DESTINATIONS.map((dest) => (
            <article
              key={dest.id}
              onClick={() => setSelected(dest)}
              className="w-[82vw] shrink-0 snap-center border border-white/15 bg-white/[0.07] p-2.5 backdrop-blur-md"
            >
              <div className="relative h-[54vh] min-h-[380px] w-full overflow-hidden bg-[#0a0d13]">
                <img
                  src={dest.image}
                  alt={dest.name}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(7,8,12,0.75) 0%, rgba(7,8,12,0.18) 38%, rgba(7,8,12,0.75) 100%)',
                  }}
                />
                <div className="relative z-10 flex h-full flex-col items-center justify-between p-5 text-center">
                  <div>
                    <h3 className="font-display text-2xl uppercase tracking-[0.06em] text-white">
                      {dest.name}
                    </h3>
                    <p className="mt-2 text-xs text-white/85">{dest.tagline}</p>
                    <span className="mt-3 inline-flex items-center gap-1 font-mono-coord text-[10px] uppercase tracking-[0.18em] text-[#f39419]">
                      <span>Explore Region</span>
                      <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                  <div className="font-mono-coord text-[10px] tracking-[0.14em] text-white/90">
                    {dest.dmsCoords}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* ─── EXPEDITION DOSSIER MODAL ─── */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.name} Expedition Dossier`}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/82 p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-4xl overflow-hidden rounded-xl border border-white/15 bg-[#0d1017]/95 shadow-[0_36px_100px_rgba(0,0,0,0.85)] md:grid-cols-12"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close dossier"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white/85 hover:bg-white hover:text-[#07080c] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative h-64 md:h-auto md:col-span-6">
              <img
                src={selected.image}
                alt={selected.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 font-mono-coord text-[10px] tracking-[0.18em] text-white/85">
                {selected.dmsCoords}
              </div>
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
              <div>
                <span className="font-mono-coord text-[10px] uppercase tracking-[0.24em] text-[#f39419]">
                  {selected.region}
                </span>
                <h3 className="font-display mt-2 text-3xl sm:text-4xl uppercase tracking-[0.04em] text-white">
                  {selected.name}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-white/75">
                  {selected.description}
                </p>

                <div className="mt-6 grid grid-cols-3 gap-3 border-y border-white/10 py-4 text-xs">
                  <div>
                    <div className="flex items-center gap-1.5 font-mono-coord text-[9px] uppercase tracking-[0.16em] text-white/45">
                      <Mountain className="h-3 w-3 text-[#f39419]" />
                      <span>Altitude</span>
                    </div>
                    <div className="mt-1 font-medium text-white/90">{selected.elevation}</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-mono-coord text-[9px] uppercase tracking-[0.16em] text-white/45">
                      <Calendar className="h-3 w-3 text-[#f39419]" />
                      <span>Window</span>
                    </div>
                    <div className="mt-1 font-medium text-white/90">{selected.bestSeason}</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-mono-coord text-[9px] uppercase tracking-[0.16em] text-white/45">
                      <Clock className="h-3 w-3 text-[#f39419]" />
                      <span>Stay</span>
                    </div>
                    <div className="mt-1 font-medium text-white/90">{selected.duration}</div>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="font-mono-coord text-[9px] uppercase tracking-[0.2em] text-white/45 mb-2.5">
                    Signature Experiences
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selected.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-full border border-white/15 bg-white/[0.04] px-3 py-1 text-[11px] text-white/85"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-7 flex items-center justify-between pt-2">
                <span className="inline-flex items-center gap-1.5 font-mono-coord text-[10px] uppercase tracking-[0.18em] text-white/50">
                  <Compass className="h-3.5 w-3.5 text-[#f39419]" />
                  <span>{selected.terrain}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-full bg-[#f4f1ea] px-5 py-2 text-xs font-medium text-[#07080c] hover:bg-[#f39419] hover:text-white transition-colors cursor-pointer"
                >
                  Continue Exploring
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
