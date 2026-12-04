import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Calendar, Clock, Compass, Mountain, Play, X } from 'lucide-react';
import { FLAGSHIP_DESTINATIONS, IndiaDestination } from '../data/destinations';

gsap.registerPlugin(ScrollTrigger);

interface DiscoverSectionProps {
  onLightZoneChange?: (light: boolean) => void;
}

const CURTAIN_COLS = [
  { delay: 0.13, span: 0.15 },
  { delay: 0.18, span: 0.15 },
  { delay: 0.14, span: 0.15 },
  { delay: 0.2, span: 0.15 },
  { delay: 0.16, span: 0.15 },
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

export function DiscoverSection({ onLightZoneChange }: DiscoverSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const bgWrapRef = useRef<HTMLDivElement>(null);
  const bgImgRef = useRef<HTMLImageElement>(null);
  const openerRef = useRef<HTMLDivElement>(null);
  const openerContentRef = useRef<HTMLDivElement>(null);
  const openerImgRef = useRef<HTMLImageElement>(null);
  const curtainWrapRef = useRef<HTMLDivElement>(null);
  const curtainColRefs = useRef<(HTMLDivElement | null)[]>([]);
  const headerRef = useRef<HTMLDivElement>(null);
  const trackWrapRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const cardLabelRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const lusionFrameRef = useRef<HTMLDivElement>(null);
  const lusionRibbonRef = useRef<SVGSVGElement>(null);
  const lusionTopFramingRef = useRef<HTMLDivElement>(null);
  const lusionBottomPromptRef = useRef<HTMLDivElement>(null);
  const lusionFooterRef = useRef<HTMLDivElement>(null);
  const mobileVideoBannerRef = useRef<HTMLDivElement>(null);

  const targetProgRef = useRef(0);
  const lightZoneRef = useRef(false);
  const dimsRef = useRef({ stageW: 1440, trackW: 5200 });

  const [selected, setSelected] = useState<IndiaDestination | null>(null);
  const [reelOpen, setReelOpen] = useState(false);

  useLayoutEffect(() => {
    const measure = () => {
      const stageW = stageRef.current?.clientWidth || window.innerWidth || 1440;
      const trackW = trackRef.current?.scrollWidth || stageW * 3.6;
      dimsRef.current = { stageW, trackW };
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
        targetProgRef.current = self.progress;
      },
    });

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let smoothP = targetProgRef.current;
    let prevSmoothP = smoothP;
    let springExp = smoothstep(0.87, 0.992, smoothP);
    let springExpV = 0;
    let jelly = 0;
    let jellyV = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const target = targetProgRef.current;
      prevSmoothP = smoothP;
      smoothP = reduceMotion.matches
        ? target
        : smoothP + (target - smoothP) * (1 - Math.exp(-dt * 11));

      // Notify Navbar cleanly when light curtain/stage covers the top bar.
      // Variant 1A keeps desktop light theme seamlessly across Beat 2/3 AND the #f4f5f8 Lusion video panel!
      const isMobile = window.innerWidth < 768;
      const elRect = el.getBoundingClientRect();
      const mobileBannerTop = mobileVideoBannerRef.current?.getBoundingClientRect().top ?? 9999;
      const isLight = isMobile
        ? elRect.top <= 80 && mobileBannerTop > 80
        : smoothP >= 0.24 && elRect.bottom > 80;
      if (isLight !== lightZoneRef.current) {
        lightZoneRef.current = isLight;
        onLightZoneChange?.(isLight);
      }

      const curtainDone = smoothP >= 0.355;
      const openerOpacity = 1 - smoothstep(0.18, 0.31, smoothP);
      const openerScale = 1 + smoothstep(0.0, 0.3, smoothP) * 0.045;

      // Option A: Opener text glides up from bottom, pauses cleanly to read, then clears before curtains
      const enterT = smoothstep(0.0, 0.12, smoothP);
      const exitT = smoothstep(0.15, 0.25, smoothP);
      const contentYVh = reduceMotion.matches
        ? 0
        : (1 - enterT) * 34 - exitT * 20;
      const contentOpacity = reduceMotion.matches
        ? 1 - exitT
        : (0.55 + enterT * 0.45) * (1 - exitT);

      // Horizontal track lands cleanly at 0.87 so 0.87->1.00 scrubs Lusion's un-tilt + scale bloom
      const trackT = smoothstep(0.22, 0.87, smoothP);
      const expandT = smoothstep(0.87, 0.992, smoothP);

      const { stageW, trackW } = dimsRef.current;
      const startX = stageW * 0.72;
      const endX = -(trackW - stageW);
      const trackX = startX + (endX - startX) * trackT;
      const cardsVisible = smoothP > 0.2;
      const headerInT = smoothstep(0.28, 0.36, smoothP);
      const headerOutT = smoothstep(0.75, 0.84, smoothP);
      const headerOpacity = headerInT * (1 - headerOutT);
      const headerYPx = reduceMotion.matches ? 0 : (1 - headerInT) * 28 - headerOutT * 16;

      // 1. Bright 3D-textured glacial backdrop
      if (bgWrapRef.current) {
        bgWrapRef.current.style.opacity = curtainDone ? '1' : '0';
      }
      if (bgImgRef.current) {
        bgImgRef.current.style.transform = `scale(${(1.0 + trackT * 0.055).toFixed(4)})`;
      }

      // 2. Beat 1 Opener
      if (openerRef.current) {
        openerRef.current.style.opacity = openerOpacity.toFixed(3);
        openerRef.current.style.visibility = openerOpacity > 0.01 ? 'visible' : 'hidden';
      }
      if (openerContentRef.current) {
        openerContentRef.current.style.transform = `translate3d(0, ${contentYVh.toFixed(2)}vh, 0)`;
        openerContentRef.current.style.opacity = contentOpacity.toFixed(3);
      }
      if (openerImgRef.current) {
        openerImgRef.current.style.transform = `scale(${openerScale.toFixed(4)})`;
      }

      // 3. Beat 2 Vertical 3D-Textured Curtain Columns (stays hidden offscreen below 104% until p > 0.12)
      if (curtainWrapRef.current) {
        curtainWrapRef.current.style.visibility = !curtainDone && smoothP > 0.12 ? 'visible' : 'hidden';
      }
      if (!curtainDone && smoothP > 0.12) {
        CURTAIN_COLS.forEach((col, idx) => {
          const elCol = curtainColRefs.current[idx];
          if (!elCol) return;
          const colT = smoothstep(col.delay, col.delay + col.span, smoothP);
          const ty = (1 - colT) * 104;
          elCol.style.transform = `translate3d(0, ${ty.toFixed(2)}%, 0)`;
        });
      }

      // 4. Beat 3 Header + Right-to-Left Oval Portals + Section 4 Off-White Landing Panel
      if (headerRef.current) {
        headerRef.current.style.opacity = headerOpacity.toFixed(3);
        headerRef.current.style.transform = `translate3d(0, ${headerYPx.toFixed(1)}px, 0)`;
      }
      if (trackWrapRef.current) {
        trackWrapRef.current.style.opacity = cardsVisible ? '1' : '0';
      }
      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${trackX.toFixed(1)}px, 0, 0)`;
      }

      // 5. Lusion Variant 1A: 0.46 jewel card + underdamped Option A Jelly (velocity squash/stretch + overshoot)
      const pRate = Math.max(-1.6, Math.min(1.6, (smoothP - prevSmoothP) / dt));
      if (reduceMotion.matches) {
        springExp = expandT;
        springExpV = 0;
        jelly = 0;
        jellyV = 0;
      } else {
        let left = dt;
        while (left > 1e-6) {
          const h = Math.min(left, 0.008);
          left -= h;
          springExpV += ((expandT - springExp) * 140 - springExpV * 14.5) * h;
          springExp += springExpV * h;
          const impulse = Math.max(-2.6, Math.min(2.6, springExpV * 0.9 + pRate * 4.4));
          jellyV += ((impulse - jelly) * 165 - jellyV * 12.2) * h;
          jelly += jellyV * h;
        }
      }

      if (lusionFrameRef.current) {
        if (reduceMotion.matches) {
          lusionFrameRef.current.style.transform = 'none';
        } else {
          const sc = 0.46 + springExp * 0.54;
          const stretch = Math.max(-0.085, Math.min(0.085, jelly * 0.048));
          const sx = sc * (1 + stretch);
          const sy = sc * (1 - stretch * 0.85);
          const skX = Math.max(-0.65, Math.min(0.65, -jelly * 0.35));
          const skY = Math.max(-0.4, Math.min(0.4, jelly * 0.22));
          const restT = 1 - springExp;
          const rz = restT * -3.6 + jelly * 1.25;
          const rx = restT * 8.5;
          const ry = restT * -5.5;
          const ty = restT * 14;
          lusionFrameRef.current.style.transform = `perspective(1400px) translate3d(0, ${ty.toFixed(1)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) skew(${skX.toFixed(2)}deg, ${skY.toFixed(2)}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
        }
      }
      const framingOpacity = Math.max(0, Math.min(1, 1 - springExp * 2.1));
      if (lusionTopFramingRef.current) {
        lusionTopFramingRef.current.style.opacity = framingOpacity.toFixed(3);
        lusionTopFramingRef.current.style.transform = `translate3d(0, ${(-springExp * 24).toFixed(1)}px, 0)`;
      }
      if (lusionBottomPromptRef.current) {
        lusionBottomPromptRef.current.style.opacity = framingOpacity.toFixed(3);
        lusionBottomPromptRef.current.style.transform = `translate3d(0, ${(springExp * 20).toFixed(1)}px, 0)`;
      }
      if (lusionRibbonRef.current) {
        const stretch = Math.max(-0.075, Math.min(0.075, jelly * 0.042));
        const rbX = -springExp * 40 - jelly * 11;
        const rbY = springExp * 15 + jelly * 5.5;
        const rbS = 1 + springExp * 0.08 + stretch * 0.45;
        lusionRibbonRef.current.style.transform = `translate3d(${rbX.toFixed(1)}px, ${rbY.toFixed(1)}px, 0) scale(${rbS.toFixed(3)})`;
      }
      if (lusionFooterRef.current) {
        lusionFooterRef.current.style.opacity = (0.35 + expandT * 0.65).toFixed(3);
      }

      const cardPitch = 345;
      const viewportCenter = stageW * 0.5;
      for (let idx = 0; idx < FLAGSHIP_DESTINATIONS.length; idx++) {
        const cardEl = cardRefs.current[idx];
        const labelEl = cardLabelRefs.current[idx];
        if (!cardEl) continue;

        const approxCenterX = trackX + (idx + 0.5) * cardPitch;
        const distNorm = Math.min(1, Math.abs(approxCenterX - viewportCenter) / (stageW * 0.42));
        const scale = 1.1 - distNorm * 0.18;
        cardEl.style.transform = `scale(${scale.toFixed(3)})`;

        if (labelEl) {
          const isCentered = distNorm < 0.35;
          labelEl.style.color = isCentered ? '#0d1118' : 'rgba(13, 17, 24, 0.58)';
          labelEl.style.fontWeight = isCentered ? '600' : '400';
        }
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      st.kill();
    };
  }, [onLightZoneChange]);

  useEffect(() => {
    if (!selected && !reelOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelected(null);
        setReelOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, reelOpen]);

  return (
    <section
      ref={sectionRef}
      id="section-discover"
      aria-label="Discover Adventures That Fit You"
      className="relative z-30 bg-[#f4f5f8] md:h-[630vh]"
    >
      {/* ─── DESKTOP PINNED 3-BEAT STAGE (Direct-DOM 60fps Scroll) ─── */}
      <div
        ref={stageRef}
        className="hidden md:block sticky top-0 h-screen w-full overflow-hidden bg-[#ebe8e0]"
      >
        {/* Bright 3D-Textured Cracked Alpine Glacier/Mineral Backdrop */}
        <div
          ref={bgWrapRef}
          aria-hidden="true"
          className="absolute inset-0 opacity-0"
        >
          <img
            ref={bgImgRef}
            src="/images/himalayan-aerial-bright.jpg"
            alt=""
            className="h-full w-full object-cover"
            style={{ transformOrigin: 'center center' }}
          />
          {/* Subtle top/bottom warm sunlit edge soften */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse at 50% 48%, rgba(244,241,234,0.18) 0%, rgba(244,241,234,0.0) 68%)',
            }}
          />
        </div>

        {/* Beat 1: Bright Sunlit Daylight Opener */}
        <div
          ref={openerRef}
          className="absolute inset-0 z-10 flex items-center justify-center px-10"
        >
          <img
            ref={openerImgRef}
            src="/images/spiti-4k.jpg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* Soft pure-white morning mist horizon blend from Manifesto page into Spiti sky */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, #ffffff 0%, rgba(255,255,255,0.82) 10%, rgba(255,255,255,0.0) 32%, rgba(244,241,234,0.16) 100%)',
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 52% 42% at 50% 48%, rgba(10,16,28,0.44) 0%, rgba(10,16,28,0.14) 55%, rgba(10,16,28,0) 100%)',
            }}
          />

          <div
            ref={openerContentRef}
            className="relative z-10 mx-auto flex max-w-5xl w-full flex-col items-center text-center will-change-transform"
            style={{ transform: 'translate3d(0, 34vh, 0)', opacity: 0.55 }}
          >
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-black/30 backdrop-blur-md px-5 py-2 mb-6">
              <span className="h-1.5 w-1.5 rounded-full bg-[#f39419]" />
              <span className="font-mono-coord text-[11px] uppercase tracking-[0.28em] text-[#f4f1ea]">
                03 // INDIA EXPEDITIONS
              </span>
            </div>

            <h2
              className="font-s3-display font-medium tracking-[-0.025em] leading-[0.98] text-white"
              style={{
                fontSize: 'clamp(56px, 7.2vw, 114px)',
                textShadow: '0 8px 38px rgba(0, 0, 0, 0.48)',
              }}
            >
              Discover{' '}
              <span className="italic font-normal text-[#f4d7c4]">
                Adventures
              </span>
              <span className="block mt-1.5">That Fit You</span>
            </h2>

            <p
              className="font-s3-sans mt-7 max-w-2xl text-base sm:text-[18px] leading-relaxed text-white"
              style={{
                textShadow:
                  '0 2px 18px rgba(0, 0, 0, 0.72), 0 1px 4px rgba(0, 0, 0, 0.58)',
              }}
            >
              From bright Himalayan cold deserts to sandstone forts and monsoon lagoons — scroll to glide through India’s flagship expeditions.
            </p>
          </div>
        </div>

        {/* Beat 2: 5 Staggered Vertical Bright 3D-Textured Curtain Columns */}
        <div
          ref={curtainWrapRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 flex"
          style={{ visibility: 'hidden' }}
        >
          {CURTAIN_COLS.map((_, idx) => (
            <div
              key={idx}
              ref={(el) => {
                curtainColRefs.current[idx] = el;
              }}
              className="relative h-full w-1/5 overflow-hidden"
              style={{ transform: 'translate3d(0, 104%, 0)' }}
            >
              <img
                src="/images/himalayan-aerial-bright.jpg"
                alt=""
                className="h-full max-w-none object-cover"
                style={{
                  width: '500%',
                  transform: `translate3d(-${idx * 20}%, 0, 0)`,
                }}
              />
            </div>
          ))}
        </div>

        {/* Beat 3 Heading: Sharp Obsidian Ink over Bright 3D Textured Stage */}
        <div
          ref={headerRef}
          className="pointer-events-none absolute inset-x-0 top-[7vh] z-25 mx-auto text-center px-6 opacity-0 will-change-transform"
        >
          <h2
            className="font-s3-display font-medium tracking-[-0.025em] leading-[0.98] text-[#0d1118]"
            style={{
              fontSize: 'clamp(42px, 5vw, 76px)',
              textShadow:
                '0 2px 22px rgba(244, 241, 234, 0.92), 0 0 6px rgba(244, 241, 234, 0.8)',
            }}
          >
            Discover{' '}
            <span className="italic font-normal text-[#b45309]">
              Adventures
            </span>
            <span className="block mt-0.5">That Fit You</span>
          </h2>
        </div>

        {/* Beat 3: Horizontal Oval Portals Ribbon + Glued Section 4 Off-White Page */}
        <div
          ref={trackWrapRef}
          className="relative z-30 flex h-full w-full items-center pointer-events-none opacity-0"
        >
          <div
            ref={trackRef}
            className="flex h-full items-center pl-8 will-change-transform"
          >
            {/* 8 Bright-Framed Oval Portals */}
            <div className="flex items-center gap-10 lg:gap-14 pr-20 pt-20">
              {FLAGSHIP_DESTINATIONS.map((dest, idx) => (
                <article
                  key={dest.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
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
                  className="group pointer-events-auto flex w-[250px] lg:w-[295px] shrink-0 cursor-pointer flex-col items-center will-change-transform"
                >
                  <div className="relative aspect-[3/3.75] w-full overflow-hidden rounded-[999px] border border-[#0d1118]/12 bg-[#e8e5dd] shadow-[0_26px_65px_rgba(13,17,24,0.18)]">
                    <img
                      src={dest.image}
                      alt={`${toTitleCase(dest.name)} — ${dest.region}`}
                      loading="eager"
                      className="h-full w-full object-cover transition-all duration-500 ease-out group-hover:scale-[1.07] group-hover:blur-[4px] group-hover:brightness-90"
                    />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 scale-75 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:scale-100">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#0d1118] shadow-[0_10px_30px_rgba(0,0,0,0.28)]">
                        <ArrowUpRight className="h-5 w-5" />
                      </span>
                    </div>
                  </div>

                  <h3
                    ref={(el) => {
                      cardLabelRefs.current[idx] = el;
                    }}
                    className="font-s3-display mt-5 text-center text-[22px] lg:text-[26px] tracking-[-0.015em] text-[#0d1118]/65 transition-colors duration-200 group-hover:text-[#0d1118]"
                  >
                    {toTitleCase(dest.name)}
                  </h3>
                </article>
              ))}
            </div>

            {/* Section 4 Lusion Variant 1A: 3D-Tilted 4K Video Slides Right-to-Left, Then Un-Tilts & Expands on Scroll */}
            <div className="relative h-screen w-screen shrink-0 overflow-hidden bg-[#f4f5f8] text-[#14161a] pointer-events-auto flex flex-col justify-between pt-[78px] pb-6 px-4 sm:px-8">
              {/* Sweeping Burnt Amber Lusion Vector Ribbon Behind Sculpted Video Frame */}
              <svg
                ref={lusionRibbonRef}
                viewBox="0 0 1440 900"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full will-change-transform"
                preserveAspectRatio="none"
              >
                <path
                  d="M-80 210 C 260 40, 480 420, 820 260 C 1100 130, 1280 280, 1520 560"
                  stroke="#f39419"
                  strokeOpacity="0.22"
                  strokeWidth="44"
                  strokeLinecap="round"
                />
              </svg>

              {/* Center Sculpted 4K Video Stage (Direction A Architectural Framing + Glass-Bezel 0.46 -> 1.00 Jelly) */}
              <div className="relative z-20 flex-1 flex items-center justify-center">
                {/* 1:1 Unscaled Top Architectural Framing (fades cleanly upward as video expands) */}
                <div
                  ref={lusionTopFramingRef}
                  className="pointer-events-none absolute inset-x-0 top-5 sm:top-7 z-30 flex flex-col items-center text-center px-6 will-change-transform"
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#14161a]/12 bg-white/85 px-3.5 py-1 backdrop-blur-sm font-mono-coord text-[10px] uppercase tracking-[0.24em] text-[#c26d12] shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
                    04 · Featured Expeditions
                  </span>
                  <p className="font-s3-display italic mt-2.5 text-lg sm:text-2xl text-[#14161a]/75">
                    From Himalayan high passes to quiet Malabar lagoons
                  </p>
                </div>

                {/* Anti-Aliased Frosted Glass-Bezel Video Container */}
                <div
                  ref={lusionFrameRef}
                  className="group relative w-[93vw] max-w-[1380px] h-[73vh] rounded-[42px] bg-white/80 p-1.5 sm:p-2 backdrop-blur-md border border-white ring-1 ring-[#14161a]/10 shadow-[0_32px_90px_rgba(13,17,24,0.16),0_8px_26px_rgba(13,17,24,0.08)] will-change-transform"
                  style={{
                    outline: '1px solid transparent',
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                    transform:
                      'perspective(1400px) translate3d(0, 14px, 0) rotateX(8.5deg) rotateY(-5.5deg) rotateZ(-3.6deg) scale(0.46)',
                  }}
                >
                  <div className="relative h-full w-full overflow-hidden rounded-[34px] bg-[#0d1118] ring-1 ring-black/15">
                    <video
                      src="/videos/india-journey-reel.mp4"
                      poster="/images/india-reel-poster.jpg"
                      autoPlay
                      loop
                      muted
                      playsInline
                      preload="metadata"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'radial-gradient(ellipse 68% 58% at 50% 50%, rgba(10,12,18,0.40) 0%, rgba(10,12,18,0.14) 60%, rgba(10,12,18,0.44) 100%)',
                      }}
                    />

                    {/* Crisp Centered Iconic Lockup (zero tiny paragraph clutter when compact) */}
                    <div className="relative z-10 flex h-full w-full items-center justify-center px-6 text-center">
                      <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-7">
                        <span
                          className="font-s3-sans font-medium uppercase tracking-[0.06em] text-white"
                          style={{
                            fontSize: 'clamp(34px, 5vw, 72px)',
                            textShadow: '0 8px 34px rgba(0,0,0,0.42)',
                          }}
                        >
                          India,
                        </span>

                        <button
                          type="button"
                          onClick={() => setReelOpen(true)}
                          aria-label="Play full 4K India aerial reel"
                          className="relative flex h-14 w-24 sm:h-[68px] sm:w-[116px] items-center justify-center rounded-full bg-white text-[#14161a] shadow-[0_14px_40px_rgba(0,0,0,0.32)] transition-all duration-300 hover:scale-105 hover:bg-[#f39419] hover:text-white cursor-pointer"
                        >
                          <Play className="h-5 w-5 sm:h-6 sm:w-6 fill-current translate-x-0.5" />
                        </button>

                        <span
                          className="font-s3-display italic font-normal text-[#f4d7c4]"
                          style={{
                            fontSize: 'clamp(40px, 5.6vw, 80px)',
                            textShadow: '0 8px 34px rgba(0,0,0,0.42)',
                          }}
                        >
                          Unfolded
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 1:1 Unscaled Bottom Scroll Prompt (fades gracefully downward on expand) */}
                <div
                  ref={lusionBottomPromptRef}
                  className="pointer-events-none absolute inset-x-0 bottom-5 sm:bottom-8 z-30 flex justify-center px-6 will-change-transform"
                >
                  <span className="inline-flex items-center gap-2 rounded-full border border-[#14161a]/12 bg-white/85 px-4 py-1.5 backdrop-blur-sm font-mono-coord text-[10px] uppercase tracking-[0.22em] text-[#14161a]/75 shadow-[0_4px_14px_rgba(0,0,0,0.04)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#f39419]" />
                    Scroll to expand full 4K · or watch reel
                  </span>
                </div>
              </div>

              {/* Lusion Micro-Markers Footer Bar */}
              <div
                ref={lusionFooterRef}
                className="relative z-20 mx-auto w-full max-w-[1380px] flex items-center justify-between pt-3 font-mono-coord text-[10px] uppercase tracking-[0.22em] text-[#14161a]/65"
              >
                <span className="hidden sm:inline">+ &nbsp; 04 // FEATURED INDIA TOURS</span>
                <span className="inline-flex items-center gap-1.5 text-[#b45309] font-medium">
                  <span>▶▶▶</span>
                  <span>4K AERIAL REEL</span>
                </span>
                <span>+ &nbsp; SCROLL DOWN ↓</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── MOBILE CLEAN BRIGHT OVAL PORTALS (< 768px) ─── */}
      <div
        className="block md:hidden relative pt-28 pb-0 px-5 text-[#0d1118]"
        style={{
          backgroundImage: `linear-gradient(180deg, rgba(244,241,234,0.2) 0%, rgba(244,241,234,0) 20%, rgba(244,241,234,0) 80%, #f4f5f8 100%), url(/images/himalayan-aerial-bright.jpg)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="text-center mb-10">
          <span className="font-mono-coord text-[11px] uppercase tracking-[0.28em] text-[#b45309]">
            03 // INDIA EXPEDITIONS
          </span>
          <h2 className="font-s3-display mt-3 text-[46px] sm:text-6xl font-medium tracking-[-0.025em] leading-[0.98] text-[#0d1118]">
            Discover{' '}
            <span className="italic font-normal text-[#b45309]">
              Adventures
            </span>
            <span className="block mt-1">That Fit You</span>
          </h2>
          <p className="font-s3-sans mt-4 max-w-sm mx-auto text-[15px] leading-relaxed text-[#0d1118]/75">
            From bright Himalayan cold deserts to sandstone forts and monsoon lagoons — glide through India’s flagship expeditions.
          </p>
        </div>

        <div className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 -mx-5 px-8">
          {FLAGSHIP_DESTINATIONS.map((dest) => (
            <article
              key={dest.id}
              onClick={() => setSelected(dest)}
              className="group flex w-[68vw] max-w-[270px] shrink-0 snap-center flex-col items-center cursor-pointer"
            >
              <div className="relative aspect-[3/3.75] w-full overflow-hidden rounded-[999px] border border-[#0d1118]/12 bg-[#e8e5dd] shadow-[0_20px_50px_rgba(13,17,24,0.16)]">
                <img
                  src={dest.image}
                  alt={toTitleCase(dest.name)}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <h3 className="font-s3-display mt-4 text-center text-[22px] font-medium text-[#0d1118]">
                {toTitleCase(dest.name)}
              </h3>
            </article>
          ))}
        </div>

        {/* Mobile Fullscreen-Feel 4K Aerial Cinema Banner + Main Heading */}
        <div
          ref={mobileVideoBannerRef}
          className="relative -mx-5 mt-14 h-[68vh] min-h-[480px] overflow-hidden bg-[#07080c] text-white flex flex-col justify-between px-6 pt-20 pb-10"
        >
          <video
            src="/videos/india-journey-reel.mp4"
            poster="/images/india-reel-poster.jpg"
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(7,8,12,0.48) 0%, rgba(7,8,12,0.22) 45%, rgba(7,8,12,0.72) 100%)',
            }}
          />
          <div className="relative z-10 font-mono-coord text-[10px] uppercase tracking-[0.24em] text-white/75">
            04 // FEATURED INDIA TOURS
          </div>
          <div className="relative z-10 text-center my-auto">
            <h2
              className="font-s3-sans text-5xl font-semibold tracking-[-0.03em] leading-[1.02] text-white"
              style={{ textShadow: '0 8px 30px rgba(0, 0, 0, 0.5)' }}
            >
              India,{' '}
              <span className="font-s3-display italic font-normal text-[#f4d7c4]">
                Unfolded
              </span>
            </h2>
            <button
              type="button"
              onClick={() => setReelOpen(true)}
              className="mt-5 inline-flex items-center gap-2.5 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#14161a] shadow-lg active:scale-95 transition-transform"
            >
              <Play className="h-3.5 w-3.5 fill-current text-[#f39419]" />
              <span>Watch 4K Reel</span>
            </button>
            <p className="font-s3-sans mt-4 text-sm leading-relaxed text-white/90 max-w-xs mx-auto">
              From sunrise marble courtyards to high Himalayan passes — six flagship journeys below.
            </p>
          </div>
          <div className="relative z-10 text-center font-mono-coord text-[10px] uppercase tracking-[0.22em] text-white/75">
            SCROLL DOWN FOR CURATED TOURS ↓
          </div>
        </div>
      </div>

      {/* ─── EXPEDITION DOSSIER MODAL ─── */}
      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${selected.name} Expedition Dossier`}
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative grid w-full max-w-4xl overflow-hidden rounded-xl border border-[#0d1118]/15 bg-[#f4f1ea] text-[#0d1118] shadow-[0_36px_100px_rgba(0,0,0,0.45)] md:grid-cols-12"
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close dossier"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#0d1118]/20 bg-white/85 text-[#0d1118] hover:bg-[#0d1118] hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="relative h-64 md:h-auto md:col-span-6">
              <img
                src={selected.image}
                alt={selected.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-4 font-mono-coord text-[10px] tracking-[0.18em] text-white/90">
                {selected.dmsCoords}
              </div>
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
              <div>
                <span className="font-mono-coord text-[10px] uppercase tracking-[0.24em] text-[#b45309]">
                  {selected.region}
                </span>
                <h3 className="font-display mt-2 text-3xl sm:text-4xl uppercase tracking-[0.04em] text-[#0d1118]">
                  {selected.name}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-[#0d1118]/75">
                  {selected.description}
                </p>

                <div className="mt-6 grid grid-cols-3 gap-3 border-y border-[#0d1118]/12 py-4 text-xs">
                  <div>
                    <div className="flex items-center gap-1.5 font-mono-coord text-[9px] uppercase tracking-[0.16em] text-[#0d1118]/50">
                      <Mountain className="h-3 w-3 text-[#b45309]" />
                      <span>Altitude</span>
                    </div>
                    <div className="mt-1 font-medium text-[#0d1118]">{selected.elevation}</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-mono-coord text-[9px] uppercase tracking-[0.16em] text-[#0d1118]/50">
                      <Calendar className="h-3 w-3 text-[#b45309]" />
                      <span>Window</span>
                    </div>
                    <div className="mt-1 font-medium text-[#0d1118]">{selected.bestSeason}</div>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5 font-mono-coord text-[9px] uppercase tracking-[0.16em] text-[#0d1118]/50">
                      <Clock className="h-3 w-3 text-[#b45309]" />
                      <span>Stay</span>
                    </div>
                    <div className="mt-1 font-medium text-[#0d1118]">{selected.duration}</div>
                  </div>
                </div>

                <div className="mt-5">
                  <div className="font-mono-coord text-[9px] uppercase tracking-[0.2em] text-[#0d1118]/50 mb-2.5">
                    Signature Experiences
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selected.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-full border border-[#0d1118]/15 bg-white px-3 py-1 text-[11px] text-[#0d1118]/85"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-7 flex items-center justify-between pt-2">
                <span className="inline-flex items-center gap-1.5 font-mono-coord text-[10px] uppercase tracking-[0.18em] text-[#0d1118]/55">
                  <Compass className="h-3.5 w-3.5 text-[#b45309]" />
                  <span>{selected.terrain}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="rounded-full bg-[#0d1118] px-5 py-2 text-xs font-medium text-[#f4f1ea] hover:bg-[#b45309] transition-colors cursor-pointer"
                >
                  Continue Exploring
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ─── FULLSCREEN 4K INDIA REEL THEATER LIGHTBOX ─── */}
      {reelOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="India Unfolded 4K Aerial Cinema Reel"
          onClick={() => setReelOpen(false)}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-6xl overflow-hidden rounded-[22px] border border-white/15 bg-black shadow-[0_32px_100px_rgba(0,0,0,0.65)]"
          >
            <button
              type="button"
              onClick={() => setReelOpen(false)}
              aria-label="Close video reel"
              className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white border border-white/25 hover:bg-[#f39419] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
            <video
              src="/videos/india-journey-reel.mp4"
              poster="/images/india-reel-poster.jpg"
              autoPlay
              loop
              controls
              playsInline
              className="aspect-video w-full object-cover"
            />
          </div>
        </div>
      )}
    </section>
  );
}
