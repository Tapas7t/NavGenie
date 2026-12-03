import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Calendar, Clock, Compass, Mountain, X } from 'lucide-react';
import { FLAGSHIP_DESTINATIONS, IndiaDestination } from '../data/destinations';

gsap.registerPlugin(ScrollTrigger);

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

function toTitleCase(str: string): string {
  return str
    .toLowerCase()
    .split(' ')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function DiscoverSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const [progress, setProgress] = useState(0);
  const [selected, setSelected] = useState<IndiaDestination | null>(null);
  const [dims, setDims] = useState({ stageW: 1440, trackW: 3200 });

  useLayoutEffect(() => {
    const measure = () => {
      const stageW = stageRef.current?.clientWidth || window.innerWidth || 1440;
      const trackW = trackRef.current?.scrollWidth || stageW * 2.4;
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
  // 0.00 -> 0.14: Opener centered display ("Discover Adventures / That Fit You")
  // 0.08 -> 0.31: 5 staggered vertical textured curtains wipe upward revealing aerial slate stage
  // 0.20 -> 0.94: Oval expedition portals glide smoothly from right -> left
  const curtainDone = progress >= 0.31;
  const openerOpacity = 1 - smoothstep(0.14, 0.27, progress);
  const openerScale = 1 + smoothstep(0.0, 0.25, progress) * 0.05;

  const trackT = smoothstep(0.2, 0.94, progress);
  const startX = dims.stageW * 0.72;
  const endX = -(dims.trackW - dims.stageW * 0.62);
  const trackX = startX + (endX - startX) * trackT;
  const cardsVisible = progress > 0.18;

  // Approximate horizontal slot pitch so center oval scales prominently like the reference
  const cardPitch = dims.trackW / FLAGSHIP_DESTINATIONS.length;
  const viewportCenter = dims.stageW * 0.5;

  return (
    <section
      ref={sectionRef}
      id="section-discover"
      aria-label="Discover Adventures That Fit You"
      className="relative z-30 bg-[#07080c] md:h-[480vh]"
    >
      {/* ─── DESKTOP PINNED 3-BEAT STAGE ─── */}
      <div
        ref={stageRef}
        className="hidden md:block sticky top-0 h-screen w-full overflow-hidden bg-[#07080c]"
      >
        {/* Aerial Cracked Mineral Slate Canvas */}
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
                'radial-gradient(ellipse at 50% 52%, rgba(7,8,12,0.12) 0%, rgba(7,8,12,0.62) 100%)',
            }}
          />
        </div>

        {/* Beat 1: Centered Display Opener */}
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

            <div className="relative z-10 mx-auto flex max-w-5xl w-full flex-col items-center text-center">
              <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-black/40 backdrop-blur-md px-4 py-1.5 mb-5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#f39419]" />
                <span className="font-mono-coord text-[10px] uppercase tracking-[0.28em] text-[#f4d7c4]">
                  03 // INDIA EXPEDITIONS
                </span>
              </div>

              <h2
                className="font-medium tracking-[-0.03em] leading-[1.02] text-white"
                style={{
                  fontSize: 'clamp(42px, 5.2vw, 76px)',
                  textShadow: '0 10px 40px rgba(0, 0, 0, 0.72)',
                }}
              >
                Discover{' '}
                <span className="font-display italic font-normal text-[#f4d7c4]">
                  Adventures
                </span>
                <span className="block mt-1">That Fit You</span>
              </h2>

              <p className="mt-6 max-w-md text-sm sm:text-[15px] leading-relaxed text-white/80">
                From high Himalayan passes to sandstone forts and monsoon rainforests — scroll to glide through India’s flagship expeditions.
              </p>
            </div>
          </div>
        )}

        {/* Beat 2: 5 Staggered Vertical Cracked-Mineral Strip Curtains */}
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

        {/* Beat 3: Persistent Centered Heading + Right-to-Left Oval Portals */}
        <div
          className="relative z-30 flex h-full w-full flex-col justify-center pointer-events-none pt-12"
          style={{
            opacity: cardsVisible ? 1 : 0,
            transition: 'opacity 300ms ease',
          }}
        >
          {/* Centered Gallery Heading right above the Oval Portals */}
          <div className="mx-auto mb-7 sm:mb-9 text-center px-6">
            <h2
              className="font-medium tracking-[-0.03em] leading-[1.04] text-white"
              style={{ fontSize: 'clamp(30px, 3.4vw, 50px)' }}
            >
              Discover{' '}
              <span className="font-display italic font-normal text-[#f4d7c4]">
                Adventures
              </span>
              <span className="block">That Fit You</span>
            </h2>
          </div>

          {/* Right-to-Left Oval Portal Ribbon */}
          <div
            ref={trackRef}
            className="flex items-center gap-10 lg:gap-14 pl-8 pr-24 will-change-transform"
            style={{
              transform: `translate3d(${trackX.toFixed(1)}px, 0, 0)`,
            }}
          >
            {FLAGSHIP_DESTINATIONS.map((dest, idx) => {
              const approxCenterX = trackX + (idx + 0.5) * cardPitch;
              const distNorm = Math.min(1, Math.abs(approxCenterX - viewportCenter) / (dims.stageW * 0.42));
              const scale = 1.1 - distNorm * 0.18; // center highlighted oval larger (~1.10), flanks (~0.92)
              const isCentered = distNorm < 0.35;

              return (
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
                  style={{
                    transform: `scale(${scale.toFixed(3)})`,
                  }}
                  className="group pointer-events-auto flex w-[250px] lg:w-[295px] shrink-0 cursor-pointer flex-col items-center transition-transform duration-300 ease-out"
                >
                  {/* Clean Vertical Oval Portal Image — blur + circular arrow icon on hover */}
                  <div className="relative aspect-[3/3.75] w-full overflow-hidden rounded-[999px] border border-white/15 bg-[#0a0d13] shadow-[0_28px_75px_rgba(0,0,0,0.75)]">
                    <img
                      src={dest.image}
                      alt={`${toTitleCase(dest.name)} — ${dest.region}`}
                      loading="eager"
                      className="h-full w-full object-cover transition-all duration-500 ease-out group-hover:scale-[1.07] group-hover:blur-[4px] group-hover:brightness-75"
                    />

                    {/* Subtle rim highlight */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-[999px] ring-1 ring-inset ring-white/15"
                    />

                    {/* Center circular arrow pill revealed cleanly on hover */}
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 scale-75 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:scale-100">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f4f1ea] text-[#07080c] shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>
                  </div>

                  {/* Place Name Centered Directly Underneath Each Oval */}
                  <h3
                    className={`mt-5 text-center tracking-[-0.01em] transition-colors duration-300 ${
                      isCentered
                        ? 'text-xl lg:text-[22px] font-semibold text-white'
                        : 'text-base lg:text-lg font-normal text-white/65 group-hover:text-white'
                    }`}
                  >
                    {toTitleCase(dest.name)}
                  </h3>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      {/* ─── MOBILE CLEAN SWIPEABLE OVAL PORTALS (< 768px) ─── */}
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
          <h2 className="mt-3 text-4xl font-medium tracking-[-0.03em] leading-[1.02] text-white">
            Discover{' '}
            <span className="font-display italic font-normal text-[#f4d7c4]">
              Adventures
            </span>
            <span className="block mt-1">That Fit You</span>
          </h2>
        </div>

        <div className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 -mx-5 px-8">
          {FLAGSHIP_DESTINATIONS.map((dest) => (
            <article
              key={dest.id}
              onClick={() => setSelected(dest)}
              className="group flex w-[68vw] max-w-[270px] shrink-0 snap-center flex-col items-center cursor-pointer"
            >
              <div className="relative aspect-[3/3.75] w-full overflow-hidden rounded-[999px] border border-white/15 bg-[#0a0d13] shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
                <img
                  src={dest.image}
                  alt={toTitleCase(dest.name)}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="mt-4 text-center text-lg font-medium text-white">
                {toTitleCase(dest.name)}
              </h3>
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
