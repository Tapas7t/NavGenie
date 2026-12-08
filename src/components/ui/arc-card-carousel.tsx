'use client';

import * as React from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Arc Card Carousel — photo cards hung on the rim of a wheel whose hub sits
 * off the left edge, so only a gentle arc of them shows. The card on the
 * wheel's equator lies flat; every card above it tips back and every card
 * below tips forward, each one turned to face the hub.
 *
 * Adapted cleanly for NavGenie: supports linear finite scroll (`loop={false}`)
 * with zero duplicate wrap-around cards so Section 4 rolls smoothly through
 * the last featured tour and releases seamlessly into Section 5, plus an
 * optional sticky backdrop layer and interactive flat-card caption slots.
 */

gsap.registerPlugin(ScrollTrigger);

export type ArcCardItem = {
  src: string;
  alt?: string;
  /** Optional eyebrow above the title, e.g. circuit / duration. */
  eyebrow?: string;
  /** Shown beside the flat card. Without any titles the caption is left out. */
  title?: string;
  /** A concise line or route summary under the title. */
  meta?: string;
  /** Optional extended description or detail line. */
  summary?: string;
  /** Optional formatted price badge (e.g. "₹68,500"). */
  price?: string;
};

export type ArcCardCarouselProps = {
  items: ArcCardItem[];
  /** Height of the pinned stage. **Must be a definite length.** */
  height?: string;
  /** Scroll per card, as a fraction of the stage height. */
  scrollPerCard?: number;
  /** Degrees of the wheel between neighbouring cards. */
  step?: number;
  /** Card corner radius in px. */
  radius?: number;
  /** Show the number, title and meta beside the flat card. */
  caption?: boolean;
  /** Loop infinitely or terminate cleanly on the final card. */
  loop?: boolean;
  /** Sticky full-stage background behind the wheel cards (z-index 0). */
  stageBackdrop?: React.ReactNode;
  /** Optional interactive action buttons rendered inside the active caption. */
  renderCaptionActions?: (item: ArcCardItem, index: number) => React.ReactNode;
  onItemClick?: (item: ArcCardItem, index: number) => void;
  onIndexChange?: (index: number) => void;
  ariaLabel?: string;
  className?: string;
};

// #region wheel
/** Where item `i` sits relative to the position, wrapped to [-n/2, n/2). */
export function offsetOf(i: number, pos: number, n: number): number {
  if (n <= 0) return 0;
  const d = (((i - pos) % n) + n) % n;
  return d >= n / 2 ? d - n : d;
}

/** Cards on the rim when looping: repeated to at least ten so wraps happen off screen. */
export function ringSize(len: number): number {
  return len > 0 ? Math.ceil(10 / len) * len : 0;
}

export function wrapIndex(i: number, n: number): number {
  if (n <= 0) return 0;
  return ((Math.round(i) % n) + n) % n;
}

export function geometry(w: number, h: number) {
  const isNarrow = w < 768;
  if (isNarrow) {
    const cardW = Math.round(Math.min(w * 0.78, h * 0.44));
    const cardH = Math.round(cardW / 1.52);
    const radius = Math.round(0.82 * Math.min(h, w * 1.9));
    return {
      cardW,
      cardH,
      radius,
      hubX: w * 0.5 - radius,
      hubY: 0.42 * h,
    };
  }

  const cardW = Math.round(Math.min(0.47 * h, w * 0.34));
  const cardH = Math.round(cardW / 1.54);
  const radius = Math.round(0.88 * h);
  const centerX = Math.max(cardW * 0.56 + 32, w * 0.255);
  return {
    cardW,
    cardH,
    radius,
    hubX: centerX - radius,
    hubY: 0.525 * h,
  };
}

export function place(
  d: number,
  stepDeg: number,
  g: { radius: number; hubX: number; hubY: number }
) {
  const deg = -d * stepDeg;
  const a = (deg * Math.PI) / 180;
  return {
    x: g.hubX + g.radius * Math.cos(a),
    y: g.hubY + g.radius * Math.sin(a),
    rot: deg,
  };
}

export function spans(count: number, loop: boolean): number {
  return Math.max(0, loop ? count : count - 1);
}

export function positionAt(progress: number, laps: number, steps: number): number {
  return (progress + laps) * steps;
}

export function scrollFor(i: number, steps: number, start: number, end: number): number {
  return steps > 0 ? start + (i / steps) * (end - start) : start;
}
// #endregion

const CSS =
  '.acc-track{position:relative;background:transparent}' +
  '.acc-stage{position:sticky;top:0;overflow:hidden}' +
  '.acc-card{position:absolute;left:0;top:0;overflow:hidden;will-change:transform;cursor:pointer;backface-visibility:hidden;' +
  'box-shadow:0 2px 4px rgba(20,22,26,.08),0 20px 44px -12px rgba(20,22,26,.34);background:var(--color-border, #e5e7ec)}' +
  '.acc-card>img{display:block;width:100%;height:100%;max-width:none;object-fit:cover;pointer-events:none}' +
  '.acc-card:focus-visible{outline:2px solid var(--color-primary, #f39419);outline-offset:3px}' +
  '.acc-cap{position:absolute;right:clamp(32px,6vw,96px);max-width:540px;transform:translateY(-50%);color:var(--color-foreground, #14161a);pointer-events:none}' +
  '.acc-eye{display:flex;align-items:center;gap:12px;margin:0 0 14px;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:11.5px;letter-spacing:.18em;text-transform:uppercase;color:#c26d12}' +
  '.acc-num{font-variant-numeric:tabular-nums;font-weight:600;color:#14161a}' +
  '.acc-title{margin:0;font-family:"Space Grotesk",system-ui,sans-serif;font-size:clamp(32px,3.8vw,54px);line-height:1.03;letter-spacing:-.035em;font-weight:600;color:#14161a}' +
  '.acc-meta{margin:14px 0 0;font-family:"JetBrains Mono",ui-monospace,monospace;font-size:12px;font-weight:500;letter-spacing:.12em;text-transform:uppercase;color:var(--color-muted-foreground, rgba(20,22,26,.55))}' +
  '.acc-sum{margin:14px 0 0;max-width:46ch;font-family:"Space Grotesk",system-ui,sans-serif;font-size:15.5px;line-height:1.62;color:rgba(20,22,26,.72)}' +
  '.acc-actions{margin-top:24px;pointer-events:auto}' +
  '.acc-cap[data-narrow]{left:0 !important;right:0;max-width:none;top:auto !important;bottom:0;transform:none;padding:72px 20px 24px;' +
  'background:linear-gradient(to top,rgba(244,245,248,.98) 76%,rgba(244,245,248,.88) 90%,transparent)}' +
  '.acc-cap[data-narrow] .acc-eye{margin-bottom:6px;font-size:11px}' +
  '.acc-cap[data-narrow] .acc-title{font-size:26px}' +
  '.acc-cap[data-narrow] .acc-meta{margin-top:6px;font-size:12px}' +
  '.acc-cap[data-narrow] .acc-sum{margin-top:6px;font-size:13.5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
  '.acc-cap[data-narrow] .acc-actions{margin-top:14px}' +
  '.acc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}';

export default function ArcCardCarousel({
  items,
  height = '100svh',
  scrollPerCard = 0.56,
  step = 14,
  radius = 14,
  caption = true,
  loop = false,
  stageBackdrop,
  renderCaptionActions,
  onItemClick,
  onIndexChange,
  ariaLabel = 'Photo carousel',
  className = '',
}: ArcCardCarouselProps) {
  const count = items.length;
  const n = loop ? ringSize(count) : count;
  const cards = React.useMemo(
    () => (count > 0 ? Array.from({ length: n }, (_, i) => items[i % count]) : []),
    [items, n, count]
  );

  const trackRef = React.useRef(null as HTMLDivElement | null);
  const stageRef = React.useRef(null as HTMLDivElement | null);
  const capRef = React.useRef(null as HTMLDivElement | null);
  const cardRefs = React.useRef([] as (HTMLDivElement | null)[]);
  const pos = React.useRef({ v: 0 });
  const st = React.useRef(null as ScrollTrigger | null);
  const geo = React.useRef(geometry(1, 1));
  const [index, setIndex] = React.useState(0);
  const [narrow, setNarrow] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);
  const onIndexRef = React.useRef(onIndexChange);
  onIndexRef.current = onIndexChange;
  const showCaption = caption && items.some((it) => it.title);

  const placeCaption = React.useCallback(() => {
    const cap = capRef.current;
    const el = stageRef.current;
    if (!cap || !el) return;
    const g = geo.current;
    cap.style.top = g.hubY + 'px';
    cap.style.left = g.hubX + g.radius + g.cardW / 2 + Math.max(40, 0.075 * el.clientHeight) + 'px';
  }, []);

  const render = React.useCallback(() => {
    const g = geo.current;
    const p = pos.current.v;
    for (let i = 0; i < n; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const d = loop ? offsetOf(i, p, n) : i - p;
      const c = place(d, step, g);
      const dist = Math.abs(d);
      const opacity = dist > 4.2 ? 0 : 1;
      el.style.opacity = String(opacity);
      el.style.pointerEvents = opacity > 0 ? 'auto' : 'none';
      el.style.transform =
        'translate3d(' +
        (c.x - g.cardW / 2).toFixed(2) +
        'px,' +
        (c.y - g.cardH / 2).toFixed(2) +
        'px,0) rotate(' +
        c.rot.toFixed(3) +
        'deg)';
      el.style.zIndex = String(Math.round((n - d) * 10) + 10);
    }
    const now = loop
      ? wrapIndex(p, count)
      : Math.max(0, Math.min(count - 1, Math.round(p)));
    setIndex((prev) => (prev === now ? prev : now));
  }, [n, count, step, loop]);

  React.useEffect(() => {
    onIndexRef.current?.(index);
  }, [index]);

  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);

  React.useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const g = geometry(el.clientWidth, el.clientHeight);
      geo.current = g;
      for (const c of cardRefs.current) {
        if (!c) continue;
        c.style.width = g.cardW + 'px';
        c.style.height = g.cardH + 'px';
      }
      placeCaption();
      setNarrow(el.clientWidth < 0.9 * el.clientHeight || el.clientWidth < 768);
      render();
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [render, placeCaption]);

  React.useLayoutEffect(placeCaption, [showCaption, placeCaption]);

  const steps = spans(count, loop);
  React.useEffect(() => {
    const track = trackRef.current;
    if (!track || count < 2) return;
    let laps = 0;
    let target = 0;
    const trigger = ScrollTrigger.create({
      trigger: track,
      start: 'top top',
      end: 'bottom bottom',
      snap: reduced
        ? undefined
        : {
            snapTo: 1 / steps,
            duration: { min: 0.45, max: 1.15 },
            delay: 0.14,
            ease: 'power2.inOut',
          },
      onUpdate: (self) => {
        if (loop && self.progress >= 1 && self.direction > 0) {
          laps += 1;
          self.scroll(self.start + 1);
          return;
        }
        target = positionAt(self.progress, laps, steps);
      },
    });
    const onWheel = (e: WheelEvent) => {
      if (!loop || e.deltaY >= 0 || trigger.scroll() > trigger.start + 1) return;
      const r = track.getBoundingClientRect();
      if (r.top > 1 || r.bottom < window.innerHeight - 1) return;
      laps -= 1;
      trigger.scroll(trigger.end - 1);
    };
    window.addEventListener('wheel', onWheel, { passive: true });
    target = positionAt(trigger.progress, 0, steps);
    pos.current.v = target;
    const tick = (_t: number, dt: number) => {
      const p = pos.current.v;
      const next = reduced ? target : p + (target - p) * (1 - Math.exp(-dt / 105));
      if (Math.abs(next - p) < 1e-4 && next === target) return;
      pos.current.v = Math.abs(target - next) < 1e-4 ? target : next;
      render();
    };
    gsap.ticker.add(tick);
    st.current = trigger;
    render();
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener('wheel', onWheel);
      trigger.kill();
      st.current = null;
    };
  }, [count, steps, loop, reduced, render]);

  // Swap caption cleanly when the flat index changes
  React.useEffect(() => {
    const cap = capRef.current;
    if (!cap || reduced) return;
    const tw = gsap.fromTo(
      cap.querySelectorAll('.acc-eye,.acc-title,.acc-meta,.acc-sum'),
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.52, ease: 'power2.out', stagger: 0.04 }
    );
    return () => {
      tw.kill();
    };
  }, [index, reduced]);

  const bringFlat = (i: number) => {
    const targetIdx = i % count;
    if (targetIdx === index && onItemClick) {
      onItemClick(items[index], index);
      return;
    }
    const s = st.current;
    if (!s) return;
    window.scrollTo({
      top: scrollFor(targetIdx, steps, s.start, s.end),
      behavior: reduced ? 'auto' : 'smooth',
    });
  };

  const current = items[index];
  return (
    <div
      ref={trackRef}
      className={'acc-track ' + className}
      style={{ height: 'calc(' + height + ' * ' + (1 + steps * scrollPerCard) + ')' }}
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
    >
      <style>{CSS}</style>
      <div ref={stageRef} className="acc-stage" style={{ height }}>
        {stageBackdrop}
        {cards.map((it, i) => (
          <div
            key={i}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            className="acc-card"
            style={{ borderRadius: radius }}
            role="button"
            tabIndex={i < count ? 0 : -1}
            aria-roledescription="slide"
            aria-label={(it.title ?? it.alt ?? 'Card') + ', ' + ((i % count) + 1) + ' of ' + count}
            onClick={() => bringFlat(i)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                bringFlat(i);
              }
            }}
          >
            <img src={it.src} alt={it.alt ?? ''} draggable={false} decoding="async" />
          </div>
        ))}
        {showCaption && current && (
          <div
            ref={capRef}
            className="acc-cap"
            data-narrow={narrow ? '' : undefined}
            style={{ zIndex: n * 20 + 20 }}
          >
            <p className="acc-eye">
              <span className="acc-num">
                {String(index + 1).padStart(2, '0')} / {String(count).padStart(2, '0')}
              </span>
              {current.eyebrow && <span>· {current.eyebrow}</span>}
            </p>
            {current.title && <h3 className="acc-title">{current.title}</h3>}
            {current.meta && <p className="acc-meta">{current.meta}</p>}
            {current.summary && <p className="acc-sum">{current.summary}</p>}
            {renderCaptionActions && (
              <div className="acc-actions">{renderCaptionActions(current, index)}</div>
            )}
          </div>
        )}
        <p className="acc-sr" aria-live="polite">
          {count
            ? 'Card ' + (index + 1) + ' of ' + count + (current?.title ? ': ' + current.title : '')
            : ''}
        </p>
      </div>
    </div>
  );
}
