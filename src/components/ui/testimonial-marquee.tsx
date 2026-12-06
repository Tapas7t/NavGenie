'use client';

import * as React from 'react';

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  avatar: string;
}

export interface TestimonialMarqueeProps {
  items: TestimonialItem[];
  /** Optional height of the masked vertical viewport (desktop). */
  height?: string;
  className?: string;
}

const MARQUEE_CSS = `
.tm-lane {
  scrollbar-width: none;
  -ms-overflow-style: none;
}
.tm-lane::-webkit-scrollbar {
  display: none;
}
`;

function TestimonialCard({ item }: { item: TestimonialItem }) {
  const [imgFailed, setImgFailed] = React.useState(false);
  const initials = item.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <article className="rounded-[16px] border border-[#E4E4E7] bg-white p-6 text-left shadow-[0_1px_2px_rgba(9,9,11,0.04)] transition-colors duration-200 hover:border-[#14161a]/25">
      <div className="flex items-center gap-3.5">
        {!imgFailed ? (
          <img
            src={item.avatar}
            alt={item.name}
            decoding="async"
            onError={() => setImgFailed(true)}
            className="h-10 w-10 shrink-0 rounded-full border border-[#E4E4E7] object-cover bg-[#f4f5f8]"
          />
        ) : (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#14161a] text-xs font-semibold text-white">
            {initials}
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-s3-sans text-[14.5px] font-semibold leading-tight text-[#09090B]">
            {item.name}
          </p>
          <p className="mt-0.5 truncate font-s3-sans text-[12px] font-normal text-[#71717A]">
            {item.role}
          </p>
        </div>
      </div>

      <div className="my-4 h-px w-full bg-[#E4E4E7]" aria-hidden="true" />

      <p className="font-s3-sans text-[14px] leading-[1.62] font-normal text-[#09090B]/80">
        {item.quote}
      </p>
    </article>
  );
}

export function TestimonialMarquee({
  items,
  height = '620px',
  className = '',
}: TestimonialMarqueeProps) {
  const [reduced, setReduced] = React.useState(false);
  const pausedColsRef = React.useRef<boolean[]>([false, false, false]);
  const laneRefs = React.useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const posRef = React.useRef<number[]>([0, 0, 0]);
  const programmaticRef = React.useRef<boolean[]>([false, false, false]);

  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Split items cleanly into 3 balanced vertical lanes
  const lanes = React.useMemo(() => {
    const cols: [TestimonialItem[], TestimonialItem[], TestimonialItem[]] = [[], [], []];
    items.forEach((item, idx) => {
      cols[idx % 3].push(item);
    });
    return cols;
  }, [items]);

  const laneConfigs = React.useMemo(
    () => [
      { durationSec: 34, reverse: false, visibilityClass: 'block' },
      { durationSec: 40, reverse: true, visibilityClass: 'hidden md:block' },
      { durationSec: 31, reverse: false, visibilityClass: 'hidden lg:block' },
    ],
    []
  );

  // Seamless rAF auto-drift that pauses on hover/focus/touch while keeping native scroll active
  React.useEffect(() => {
    if (reduced) return;

    // Initialize every lane inside the safe middle band [0.5 * oneSet, 1.5 * oneSet)
    laneRefs.current.forEach((el, idx) => {
      if (!el) return;
      const oneSet = el.scrollHeight / 3;
      if (oneSet > 0) {
        programmaticRef.current[idx] = true;
        el.scrollTop = oneSet;
        posRef.current[idx] = oneSet;
      } else {
        posRef.current[idx] = el.scrollTop;
      }
    });

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      laneRefs.current.forEach((el, idx) => {
        if (!el || el.clientHeight === 0 || pausedColsRef.current[idx]) return;
        const oneSet = el.scrollHeight / 3;
        if (oneSet <= 0) return;
        const cfg = laneConfigs[idx];
        const speed = oneSet / cfg.durationSec;
        let next = posRef.current[idx] + (cfg.reverse ? -1 : 1) * speed * dt;
        if (next >= 1.5 * oneSet) next -= oneSet;
        if (next < 0.5 * oneSet) next += oneSet;
        posRef.current[idx] = next;
        programmaticRef.current[idx] = true;
        el.scrollTop = next;
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    // Attach non-passive wheel listeners per column so wheel always scrolls the hovered lane seamlessly
    const wheelCleanups: (() => void)[] = [];
    laneRefs.current.forEach((el, idx) => {
      if (!el) return;
      const onWheel = (e: WheelEvent) => {
        e.stopPropagation();
        const oneSet = el.scrollHeight / 3;
        if (oneSet <= 0) return;
        e.preventDefault();
        pausedColsRef.current[idx] = true;
        let next = posRef.current[idx] + e.deltaY;
        while (next >= 1.5 * oneSet) next -= oneSet;
        while (next < 0.5 * oneSet) next += oneSet;
        posRef.current[idx] = next;
        programmaticRef.current[idx] = true;
        el.scrollTop = next;
      };
      el.addEventListener('wheel', onWheel, { passive: false });
      wheelCleanups.push(() => el.removeEventListener('wheel', onWheel));
    });

    return () => {
      cancelAnimationFrame(rafId);
      wheelCleanups.forEach((fn) => fn());
    };
  }, [reduced, laneConfigs, lanes]);

  const handleLaneScroll = (idx: number) => {
    const el = laneRefs.current[idx];
    if (!el) return;
    if (programmaticRef.current[idx]) {
      programmaticRef.current[idx] = false;
      return;
    }
    const oneSet = el.scrollHeight / 3;
    if (oneSet > 0) {
      if (el.scrollTop >= 1.5 * oneSet) {
        programmaticRef.current[idx] = true;
        el.scrollTop -= oneSet;
      } else if (el.scrollTop < 0.5 * oneSet) {
        programmaticRef.current[idx] = true;
        el.scrollTop += oneSet;
      }
    }
    posRef.current[idx] = el.scrollTop;
  };

  // Reduced-motion fallback: static readable grid (no clipping, no scrolling loop)
  if (reduced) {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 ${className}`}>
        {items.map((item) => (
          <TestimonialCard key={item.id} item={item} />
        ))}
      </div>
    );
  }

  return (
    <div
      className={`tm-wrap relative overflow-hidden ${className}`}
      style={{
        height,
        maskImage:
          'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to bottom, transparent 0%, black 14%, black 86%, transparent 100%)',
      }}
    >
      <style>{MARQUEE_CSS}</style>
      <div className="grid h-full grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {lanes.map((colItems, colIdx) => {
          const cfg = laneConfigs[colIdx];
          return (
            <div
              key={colIdx}
              ref={(node) => {
                laneRefs.current[colIdx] = node;
              }}
              onScroll={() => handleLaneScroll(colIdx)}
              onMouseEnter={() => {
                pausedColsRef.current[colIdx] = true;
              }}
              onMouseLeave={() => {
                pausedColsRef.current[colIdx] = false;
              }}
              onFocusCapture={() => {
                pausedColsRef.current[colIdx] = true;
              }}
              onBlurCapture={() => {
                pausedColsRef.current[colIdx] = false;
              }}
              onTouchStart={() => {
                pausedColsRef.current[colIdx] = true;
              }}
              onTouchEnd={() => {
                pausedColsRef.current[colIdx] = false;
              }}
              data-lenis-prevent
              tabIndex={0}
              aria-label={`Testimonial column ${colIdx + 1}`}
              className={`tm-lane relative h-full overflow-y-auto focus:outline-none ${cfg.visibilityClass}`}
            >
              <div className="flex flex-col gap-5 pb-5">
                {/* Triplicate set so both up & down manual scroll and auto-drift wrap seamlessly */}
                {[0, 1, 2].map((dup) => (
                  <div
                    key={dup}
                    aria-hidden={dup !== 0 || undefined}
                    className="flex flex-col gap-5"
                  >
                    {colItems.map((item) => (
                      <TestimonialCard key={`${dup}-${item.id}`} item={item} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TestimonialMarquee;
