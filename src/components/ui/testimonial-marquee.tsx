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
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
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
  const [draggingCol, setDraggingCol] = React.useState<number | null>(null);
  const pausedColsRef = React.useRef<boolean[]>([false, false, false]);
  const laneRefs = React.useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const trackRefs = React.useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const posRef = React.useRef<number[]>([0, 0, 0]);
  const inertiaRef = React.useRef<number[]>([0, 0, 0]);
  const dragRef = React.useRef<{
    colIdx: number;
    startY: number;
    startPos: number;
    lastY: number;
    lastTime: number;
    velocity: number;
  } | null>(null);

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

  const wrapPos = React.useCallback((val: number, oneSet: number) => {
    if (oneSet <= 0) return 0;
    return ((val % oneSet) + oneSet) % oneSet;
  }, []);

  // Seamless rAF auto-drift + post-drag inertia using GPU translate3d (normal wheel scrolls the page)
  React.useEffect(() => {
    if (reduced) return;

    laneRefs.current.forEach((el, idx) => {
      const track = trackRefs.current[idx];
      if (!el || !track) return;
      const oneSet = track.scrollHeight / 3;
      if (oneSet > 0) {
        posRef.current[idx] = laneConfigs[idx].reverse ? oneSet * 0.5 : 0;
        track.style.transform = `translate3d(0, -${posRef.current[idx]}px, 0)`;
      }
    });

    let rafId = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      laneRefs.current.forEach((el, idx) => {
        const track = trackRefs.current[idx];
        if (!el || !track || el.clientHeight === 0) return;
        const oneSet = track.scrollHeight / 3;
        if (oneSet <= 0) return;

        // Skip auto/inertia while actively dragging this column
        if (dragRef.current?.colIdx === idx) return;

        let next = posRef.current[idx];
        let changed = false;

        if (Math.abs(inertiaRef.current[idx]) > 8) {
          next += inertiaRef.current[idx] * dt;
          inertiaRef.current[idx] *= Math.pow(0.04, dt);
          changed = true;
        } else {
          inertiaRef.current[idx] = 0;
          if (!pausedColsRef.current[idx]) {
            const cfg = laneConfigs[idx];
            const speed = oneSet / cfg.durationSec;
            next += (cfg.reverse ? -1 : 1) * speed * dt;
            changed = true;
          }
        }

        if (changed) {
          next = wrapPos(next, oneSet);
          posRef.current[idx] = next;
          track.style.transform = `translate3d(0, -${next}px, 0)`;
        }
      });

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reduced, laneConfigs, lanes, wrapPos]);

  const handlePointerDown = (colIdx: number, e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pausedColsRef.current[colIdx] = true;
    inertiaRef.current[colIdx] = 0;
    dragRef.current = {
      colIdx,
      startY: e.clientY,
      startPos: posRef.current[colIdx],
      lastY: e.clientY,
      lastTime: performance.now(),
      velocity: 0,
    };
    setDraggingCol(colIdx);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unsupported
    }
  };

  const handlePointerMove = (colIdx: number, e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.colIdx !== colIdx) return;
    const track = trackRefs.current[colIdx];
    if (!track) return;
    const oneSet = track.scrollHeight / 3;
    if (oneSet <= 0) return;

    const now = performance.now();
    const dt = Math.max((now - drag.lastTime) / 1000, 0.008);
    const instVel = -(e.clientY - drag.lastY) / dt;
    drag.velocity = drag.velocity * 0.5 + instVel * 0.5;
    drag.lastY = e.clientY;
    drag.lastTime = now;

    const dy = e.clientY - drag.startY;
    const next = wrapPos(drag.startPos - dy, oneSet);
    posRef.current[colIdx] = next;
    track.style.transform = `translate3d(0, -${next}px, 0)`;
  };

  const handlePointerEnd = (colIdx: number, e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.colIdx !== colIdx) return;
    inertiaRef.current[colIdx] = Math.max(-1800, Math.min(1800, drag.velocity));
    dragRef.current = null;
    setDraggingCol(null);
    if (e.pointerType !== 'mouse') {
      pausedColsRef.current[colIdx] = false;
    }
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore if already released
    }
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
          const isDragging = draggingCol === colIdx;
          return (
            <div
              key={colIdx}
              ref={(node) => {
                laneRefs.current[colIdx] = node;
              }}
              onPointerDown={(e) => handlePointerDown(colIdx, e)}
              onPointerMove={(e) => handlePointerMove(colIdx, e)}
              onPointerUp={(e) => handlePointerEnd(colIdx, e)}
              onPointerCancel={(e) => handlePointerEnd(colIdx, e)}
              onMouseEnter={() => {
                pausedColsRef.current[colIdx] = true;
              }}
              onMouseLeave={() => {
                if (dragRef.current?.colIdx !== colIdx) {
                  pausedColsRef.current[colIdx] = false;
                }
              }}
              onFocusCapture={() => {
                pausedColsRef.current[colIdx] = true;
              }}
              onBlurCapture={() => {
                pausedColsRef.current[colIdx] = false;
              }}
              tabIndex={0}
              aria-label={`Draggable testimonial column ${colIdx + 1}`}
              className={`tm-lane relative h-full overflow-hidden focus:outline-none ${
                isDragging ? 'cursor-grabbing' : 'cursor-grab'
              } ${cfg.visibilityClass}`}
            >
              <div
                ref={(node) => {
                  trackRefs.current[colIdx] = node;
                }}
                className="flex flex-col gap-5 pb-5 will-change-transform"
              >
                {/* Triplicate set so dragging up or down wraps seamlessly */}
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
