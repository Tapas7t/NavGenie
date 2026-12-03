import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, Play, X } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface FlightRoute {
  id: string;
  label: string;
  originCity: string;
  originCoords: string;
  corridorLabel: string;
  destHeadline: string;
  destSub: string;
  flyingTime: string;
  distance: string;
  tempAndAlt: string;
  previewImage: string;
  previewTitle: string;
  // Smooth SVG cubic/quadratic curve control inside [0..600, 0..760] viewBox
  startPt: [number, number];
  ctrlPt: [number, number];
  endPt: [number, number];
}

const ROUTES: FlightRoute[] = [
  {
    id: 'ladakh',
    label: 'DEL → IXH',
    originCity: 'NEW DELHI, IGI HUB',
    originCoords: '28° 33′ N · 77° 06′ E',
    corridorLabel: 'PIR PANJAL RIDGE · 5,300M',
    destHeadline: 'Kushok Bakula Rim',
    destSub: 'LEH, LADAKH',
    flyingTime: '01:25 HRS',
    distance: '640 KM / 398 MI',
    tempAndAlt: '-2°C / 3,500 M',
    previewImage: '/images/ladakh-4k.jpg',
    previewTitle: 'High Himalayan Ridge Flight',
    startPt: [320, 120],
    ctrlPt: [220, 390],
    endPt: [345, 650],
  },
  {
    id: 'udaipur',
    label: 'BOM → UDR',
    originCity: 'MUMBAI, CHHATRAPATI',
    originCoords: '19° 05′ N · 72° 52′ E',
    corridorLabel: 'ARAVALLI ESCARPMENT',
    destHeadline: 'Lake Pichola Basin',
    destSub: 'UDAIPUR, RAJASTHAN',
    flyingTime: '01:30 HRS',
    distance: '655 KM / 407 MI',
    tempAndAlt: '21°C / 598 M',
    previewImage: '/images/udaipur-4k.jpg',
    previewTitle: 'Dusk Over Mewar Lakes',
    startPt: [270, 120],
    ctrlPt: [380, 385],
    endPt: [300, 650],
  },
  {
    id: 'hampi',
    label: 'BLR → VDX',
    originCity: 'BENGALURU, KEMPEGOWDA',
    originCoords: '13° 11′ N · 77° 42′ E',
    corridorLabel: 'DECCAN GRANITE BELT',
    destHeadline: 'Tungabhadra Tors',
    destSub: 'HAMPI, KARNATAKA',
    flyingTime: '01:05 HRS',
    distance: '342 KM / 212 MI',
    tempAndAlt: '26°C / 467 M',
    previewImage: '/images/hampi-4k.jpg',
    previewTitle: 'Monolithic Temple Valley',
    startPt: [330, 120],
    ctrlPt: [255, 390],
    endPt: [310, 650],
  },
  {
    id: 'andaman',
    label: 'MAA → IXZ',
    originCity: 'CHENNAI, COROMANDEL',
    originCoords: '12° 59′ N · 80° 10′ E',
    corridorLabel: 'BAY OF BENGAL',
    destHeadline: 'Swaraj Reef Arc',
    destSub: 'ANDAMAN ISLANDS',
    flyingTime: '02:15 HRS',
    distance: '1,370 KM / 851 MI',
    tempAndAlt: '28°C / 29° F',
    previewImage: '/images/andaman-4k.jpg',
    previewTitle: 'Emerald Archipelago Drift',
    startPt: [280, 120],
    ctrlPt: [205, 410],
    endPt: [360, 650],
  },
];

function evalQuad(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  t: number
): [number, number] {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1],
  ];
}

interface FlightRouteSectionProps {
  onNextSection: () => void;
  onActiveChange?: (inView: boolean) => void;
}

export function FlightRouteSection({
  onNextSection,
  onActiveChange,
}: FlightRouteSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const beaconRef = useRef<SVGGElement>(null);
  const targetProgRef = useRef(0);

  const [routeIdx, setRouteIdx] = useState(0);
  const [filmPreviewOpen, setFilmPreviewOpen] = useState(false);

  const route = ROUTES[routeIdx];
  const routeRef = useRef(route);
  routeRef.current = route;

  useEffect(() => {
    const track = trackRef.current;
    const sec = sectionRef.current;
    if (!track || !sec) return;

    const stTrack = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (self) => {
        targetProgRef.current = self.progress;
      },
    });

    const stTheme = ScrollTrigger.create({
      trigger: sec,
      start: 'top 90px',
      end: 'bottom 90px',
      onEnter: () => onActiveChange?.(true),
      onEnterBack: () => onActiveChange?.(true),
      onLeave: () => onActiveChange?.(false),
      onLeaveBack: () => onActiveChange?.(false),
    });

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let smoothP = targetProgRef.current;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const target = targetProgRef.current;
      smoothP = reduceMotion.matches
        ? target
        : smoothP + (target - smoothP) * (1 - Math.exp(-dt * 10));

      const beaconT = Math.max(0.06, Math.min(0.96, smoothP));
      const r = routeRef.current;
      const [bx, by] = evalQuad(r.startPt, r.ctrlPt, r.endPt, beaconT);
      if (beaconRef.current) {
        beaconRef.current.setAttribute('transform', `translate(${bx.toFixed(1)}, ${by.toFixed(1)})`);
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      stTrack.kill();
      stTheme.kill();
    };
  }, [onActiveChange]);

  const pathD = `M ${route.startPt[0]} ${route.startPt[1]} Q ${route.ctrlPt[0]} ${route.ctrlPt[1]} ${route.endPt[0]} ${route.endPt[1]}`;

  return (
    <section
      ref={sectionRef}
      id="section-globe"
      aria-label="Flight Telemetry and Route Canvas"
      className="relative z-30 bg-[#f4f1ea] text-[#0d1118]"
    >
      {/* Subtle 5-column vertical architectural hairline grid (continuous with Section 4 opener) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 grid grid-cols-5"
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-full border-r border-[#0d1118]/[0.07] last:border-r-0"
          />
        ))}
      </div>

      {/* ─── STICKY SCROLL-SCRUBBED FLIGHT TELEMETRY & CURVED PATH STAGE ─── */}
      <div ref={trackRef} className="relative z-10 md:h-[230vh]">
        <div className="md:sticky md:top-0 flex min-h-screen md:h-screen w-full flex-col justify-center px-6 pt-28 pb-16 sm:px-12 sm:py-24">
          <div className="mx-auto grid w-full max-w-7xl items-center gap-8 lg:grid-cols-12">
            {/* LEFT: Off-White Editorial Flight Telemetry Card (White Desert structure in warm stone off-white) */}
            <div className="lg:col-span-4 z-20">
              <div className="mb-4 flex flex-wrap gap-1.5">
                {ROUTES.map((r, idx) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRouteIdx(idx)}
                    className={`rounded-full px-3 py-1.5 font-mono-coord text-[10px] uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                      idx === routeIdx
                        ? 'bg-[#0d1118] text-[#f4f1ea]'
                        : 'border border-[#0d1118]/18 bg-white/60 text-[#0d1118]/70 hover:bg-white hover:text-[#0d1118]'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              <div className="rounded-md border border-[#0d1118]/12 bg-white/75 p-6 sm:p-8 shadow-[0_24px_65px_rgba(13,17,24,0.08)] backdrop-blur-md">
                <div className="border-b border-dotted border-[#0d1118]/25 pb-5">
                  <div className="font-display italic text-sm text-[#0d1118]/65">
                    Flying time
                  </div>
                  <div className="mt-1.5 text-3xl sm:text-4xl font-light tracking-[-0.02em] text-[#0d1118]">
                    {route.flyingTime}
                  </div>
                </div>

                <div className="border-b border-dotted border-[#0d1118]/25 py-5">
                  <div className="font-display italic text-sm text-[#0d1118]/65">
                    Distance
                  </div>
                  <div className="mt-1.5 text-3xl sm:text-4xl font-light tracking-[-0.02em] text-[#0d1118]">
                    {route.distance}
                  </div>
                </div>

                <div className="pt-5">
                  <div className="font-display italic text-sm text-[#0d1118]/65">
                    Seasonal temp &amp; elevation
                  </div>
                  <div className="mt-1.5 text-3xl sm:text-4xl font-light tracking-[-0.02em] text-[#0d1118]">
                    {route.tempAndAlt}
                  </div>
                </div>
              </div>
            </div>

            {/* CENTER: Topographic Origin/Destination Relief Silhouettes + Scroll-Scrubbed Flight Arc */}
            <div className="relative lg:col-span-5 flex items-center justify-center">
              <div className="relative w-full max-w-[540px] h-[520px] sm:h-[620px]">
                {/* Topographic Relief Massif Silhouettes & Sweeping Curved Trajectory */}
                <svg
                  viewBox="0 0 600 760"
                  className="h-full w-full overflow-visible"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id="routeArcGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0d1118" stopOpacity="0.25" />
                      <stop offset="45%" stopColor="#c26d12" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#0d1118" stopOpacity="0.3" />
                    </linearGradient>
                    <linearGradient id="topTerrainGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#141923" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#141923" stopOpacity="0.06" />
                    </linearGradient>
                    <linearGradient id="botTerrainGrad" x1="0" y1="1" x2="0" y2="0">
                      <stop offset="0%" stopColor="#141923" stopOpacity="0.34" />
                      <stop offset="100%" stopColor="#141923" stopOpacity="0.06" />
                    </linearGradient>
                  </defs>

                  {/* Top sculpted origin landmass relief contour */}
                  <path
                    d="M 90 -10 L 520 -10 L 495 44 Q 445 86 385 96 L 340 112 L 295 104 Q 210 92 155 54 Z"
                    fill="url(#topTerrainGrad)"
                    stroke="rgba(13,17,24,0.16)"
                    strokeWidth="1"
                  />
                  <path
                    d="M 145 -10 L 460 -10 Q 405 56 328 74 Q 230 68 170 22 Z"
                    fill="rgba(13,17,24,0.08)"
                  />

                  {/* Bottom sculpted arrival ridge relief contour */}
                  <path
                    d="M 65 770 L 545 770 L 515 705 Q 455 660 390 650 L 345 642 L 285 654 Q 205 666 135 708 Z"
                    fill="url(#botTerrainGrad)"
                    stroke="rgba(13,17,24,0.16)"
                    strokeWidth="1"
                  />
                  <path
                    d="M 130 770 L 475 770 Q 415 698 335 682 Q 235 688 165 732 Z"
                    fill="rgba(13,17,24,0.08)"
                  />

                  {/* Topographic meridian rings subtle background */}
                  <circle
                    cx="300"
                    cy="380"
                    r="235"
                    fill="none"
                    stroke="rgba(13,17,24,0.06)"
                    strokeDasharray="4 6"
                  />
                  <circle
                    cx="300"
                    cy="380"
                    r="320"
                    fill="none"
                    stroke="rgba(13,17,24,0.045)"
                  />

                  {/* Base muted route hairline */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="rgba(13,17,24,0.22)"
                    strokeWidth="1.5"
                    strokeDasharray="4 5"
                  />

                  {/* Highlighted active route arc */}
                  <path
                    d={pathD}
                    fill="none"
                    stroke="url(#routeArcGrad)"
                    strokeWidth="2.4"
                  />

                  {/* Origin & Destination Nodes */}
                  <circle cx={route.startPt[0]} cy={route.startPt[1]} r="4.5" fill="#0d1118" />
                  <circle cx={route.endPt[0]} cy={route.endPt[1]} r="5" fill="#d97706" />

                  {/* Live Scroll-Tracked Aircraft / Waypoint Beacon */}
                  <g ref={beaconRef} transform={`translate(${route.startPt[0]}, ${route.startPt[1]})`}>
                    <circle r="24" fill="rgba(217, 119, 6, 0.14)" />
                    <circle
                      r="15"
                      fill="none"
                      stroke="rgba(217, 119, 6, 0.45)"
                      strokeWidth="1"
                    />
                    <circle r="5.5" fill="#d97706" />
                  </g>
                </svg>

                {/* Top Origin Callout cleanly tucked above path start */}
                <div className="pointer-events-none absolute inset-x-10 top-2 flex flex-col items-center text-center">
                  <div className="font-display italic text-sm text-[#0d1118]/75">
                    Starting point
                  </div>
                  <div className="font-mono-coord text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0d1118] mt-0.5">
                    {route.originCity}
                  </div>
                  <div className="font-mono-coord text-[9px] tracking-[0.16em] text-[#0d1118]/55 mt-0.5">
                    {route.originCoords}
                  </div>
                </div>

                {/* Corridor label right */}
                <div className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 font-mono-coord text-[9px] uppercase tracking-[0.22em] text-[#0d1118]/45">
                  {route.corridorLabel}
                </div>

                {/* Bottom Arrival Callout cleanly below path end */}
                <div className="pointer-events-none absolute inset-x-10 bottom-2 flex flex-col items-center text-center">
                  <div className="font-display italic text-sm text-[#0d1118]/75">
                    {route.destHeadline}
                  </div>
                  <div className="font-mono-coord text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0d1118] mt-0.5">
                    {route.destSub}
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: Compact Route Visual Film/Preview Thumbnail Box */}
            <div className="lg:col-span-3 flex flex-col items-end justify-end lg:self-end lg:pb-10 z-20">
              <button
                type="button"
                onClick={() => setFilmPreviewOpen(true)}
                className="group relative w-full max-w-[300px] overflow-hidden rounded-sm border border-[#0d1118]/15 bg-white p-1.5 shadow-[0_22px_55px_rgba(13,17,24,0.12)] cursor-pointer text-left"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-[#0d1118]">
                  <img
                    src={route.previewImage}
                    alt={route.previewTitle}
                    className="h-full w-full object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.06]"
                  />
                  <div className="absolute inset-0 bg-black/25 flex items-center justify-center gap-2 text-white">
                    <span className="font-mono-coord text-[10px] uppercase tracking-[0.2em]">
                      Preview Terrain
                    </span>
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#0d1118]">
                      <Play className="h-3 w-3 fill-current" />
                    </span>
                  </div>
                </div>
                <div className="px-2 py-2 flex items-center justify-between font-mono-coord text-[9px] uppercase tracking-[0.18em] text-[#0d1118]/65">
                  <span>{route.previewTitle}</span>
                  <span>4K</span>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ─── OFF-WHITE ARCHITECTURAL HORIZON FINALE ("START PLANNING YOUR ADVENTURE") ─── */}
      <div className="relative z-10 border-t border-[#0d1118]/10 bg-[#f4f1ea] px-6 py-24 sm:py-32 text-center overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-30"
        >
          <img
            src="/images/spiti-4k.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #f4f1ea 0%, rgba(244,241,234,0.55) 45%, rgba(244,241,234,0.65) 75%, #f4f1ea 100%)',
            }}
          />
        </div>

        <div className="relative z-10 mx-auto max-w-3xl">
          <div className="font-mono-coord text-[10px] uppercase tracking-[0.28em] text-[#c26d12]">
            04 // NEXT CHAPTER
          </div>
          <h3
            className="font-display mt-4 uppercase tracking-[0.04em] leading-[1.02] text-[#0d1118]"
            style={{ fontSize: 'clamp(34px, 4.8vw, 66px)' }}
          >
            Start Planning Your
            <span className="block italic font-normal mt-1">Adventure</span>
          </h3>
          <p className="mx-auto mt-4 max-w-md text-sm text-[#0d1118]/70">
            Transition straight from India’s flight corridors into our AI Spatial Travel Companion in Section 05.
          </p>

          <button
            type="button"
            onClick={onNextSection}
            className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-[#0d1118]/25 bg-[#0d1118] px-7 py-3.5 text-xs font-medium uppercase tracking-[0.2em] text-[#f4f1ea] hover:bg-[#d97706] hover:border-[#d97706] transition-colors cursor-pointer"
          >
            <span>05 // AI Companion</span>
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Preview Lightbox */}
      {filmPreviewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setFilmPreviewOpen(false)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/82 p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-lg border border-white/15 bg-[#0d1017] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setFilmPreviewOpen(false)}
              aria-label="Close terrain preview"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-white hover:text-[#0d1118] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={route.previewImage}
              alt={route.previewTitle}
              className="max-h-[75vh] w-full object-cover"
            />
            <div className="flex items-center justify-between px-6 py-4 text-xs text-white/80 font-mono-coord uppercase tracking-[0.18em]">
              <span>
                {route.originCity} → {route.destSub}
              </span>
              <span>
                {route.flyingTime} · {route.distance}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
