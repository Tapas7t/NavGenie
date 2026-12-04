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
@keyframes tm-scroll-up {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(0, -50%, 0); }
}
@keyframes tm-scroll-down {
  0% { transform: translate3d(0, -50%, 0); }
  100% { transform: translate3d(0, 0, 0); }
}
.tm-lane-up {
  animation: tm-scroll-up var(--tm-dur, 36s) linear infinite;
}
.tm-lane-down {
  animation: tm-scroll-down var(--tm-dur, 42s) linear infinite;
}
.tm-wrap:hover .tm-track,
.tm-wrap:focus-within .tm-track {
  animation-play-state: paused;
}
@media (prefers-reduced-motion: reduce) {
  .tm-track {
    animation: none !important;
    transform: none !important;
  }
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

  const laneConfigs = [
    { duration: '34s', reverse: false, visibilityClass: 'block' },
    { duration: '40s', reverse: true, visibilityClass: 'hidden md:block' },
    { duration: '31s', reverse: false, visibilityClass: 'hidden lg:block' },
  ];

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
            <div key={colIdx} className={`relative h-full overflow-hidden ${cfg.visibilityClass}`}>
              <div
                className={`tm-track flex flex-col gap-5 will-change-transform ${
                  cfg.reverse ? 'tm-lane-down' : 'tm-lane-up'
                }`}
                style={{ '--tm-dur': cfg.duration } as React.CSSProperties}
              >
                {/* Duplicate set for seamless infinite vertical loop */}
                {[0, 1].map((dup) => (
                  <div
                    key={dup}
                    aria-hidden={dup === 1 || undefined}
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
