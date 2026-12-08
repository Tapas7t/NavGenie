import { useEffect, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';

interface NavbarProps {
  onScrollTo: (targetId: string) => void;
}

const LEFT_LINKS = [
  { label: 'Home', id: 'section-hero', featured: true },
  { label: 'Discover', id: 'section-discover' },
  { label: 'Tours', id: 'section-routes' },
  { label: 'How We Plan', id: 'section-itinerary' },
];

const RIGHT_LINKS = [
  { label: 'Stories', id: 'section-stories' },
  { label: 'Start Planning', id: 'section-waiting' },
];

export function Navbar({ onScrollTo }: NavbarProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const handleJump = (id: string) => {
    setOpen(false);
    onScrollTo(id);
  };

  return (
    <>
      {/* Dimmed backdrop while Menu Box is open */}
      {open && (
        <div
          aria-hidden="true"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-[2px] transition-opacity duration-300"
        />
      )}

      <header className="relative z-40 w-full">
        {/* Top Row: Left Menu, Centered NavGenie Logo, Right CTA Pill */}
        <div className="relative flex items-center justify-between">
          {/* Left: 4-Dot Menu / Close Toggle */}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            className="group inline-flex items-center gap-2.5 text-sm font-medium text-white cursor-pointer"
          >
            <span className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-gradient-to-b from-white to-[#eae6df] text-[#111318] shadow-[0_10px_24px_-4px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-2px_4px_rgba(0,0,0,0.12)] transition-transform duration-300 group-hover:scale-105">
              <span
                className={`grid grid-cols-2 gap-[3.5px] transition-transform duration-300 ${
                  open ? 'rotate-45' : ''
                }`}
              >
                <span className="h-[4.5px] w-[4.5px] rounded-full bg-[#111318]" />
                <span className="h-[4.5px] w-[4.5px] rounded-full bg-[#111318]" />
                <span className="h-[4.5px] w-[4.5px] rounded-full bg-[#111318]" />
                <span className="h-[4.5px] w-[4.5px] rounded-full bg-[#111318]" />
              </span>
            </span>
            <span className="hidden sm:inline tracking-[-0.01em] text-white/95 drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]">
              {open ? 'Close' : 'Menu'}
            </span>
          </button>

          {/* Center: NavGenie Logo */}
          <button
            type="button"
            onClick={() => handleJump('section-hero')}
            aria-label="NavGenie Home"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer"
          >
            <img
              src="/images/navgenie-logo-white.png"
              alt="NavGenie"
              className="h-5 sm:h-8 w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
            />
          </button>

          {/* Right: Plan a Trip / Start Journey White Pill */}
          <button
            type="button"
            onClick={() => handleJump('section-discover')}
            className="inline-flex items-center gap-2 sm:gap-2.5 rounded-full bg-gradient-to-b from-white to-[#ede8e0] pl-3 pr-1 py-1 sm:pl-4 sm:pr-1.5 sm:py-1.5 text-[11px] sm:text-[13px] font-medium text-[#111318] shadow-[0_12px_28px_-6px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.95),inset_0_-2px_4px_rgba(0,0,0,0.1)] transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
          >
            <span>Plan a Trip</span>
            <span className="flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-[#f5e3e8] text-[#111318]">
              <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
            </span>
          </button>
        </div>

        {/* Floating Menu Box (2-column sections + Concierge contact) */}
        {open && (
          <nav
            aria-label="Hero navigation menu"
            className="mt-4 w-full max-w-[540px] rounded-2xl border border-white/12 bg-[#141414]/94 p-2.5 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.75)] backdrop-blur-xl"
          >
            <div className="rounded-xl border border-dashed border-white/14 px-6 py-6 sm:px-8 sm:py-7">
              <div className="grid grid-cols-2 gap-x-8 gap-y-3">
                {/* Left Column */}
                <div className="flex flex-col gap-3">
                  {LEFT_LINKS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleJump(item.id)}
                      className={`text-left text-xl sm:text-2xl tracking-[-0.02em] transition-colors cursor-pointer ${
                        item.featured
                          ? 'font-serif italic text-[#f5e6c8] hover:text-white'
                          : 'font-medium text-white/65 hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                {/* Right Column */}
                <div className="flex flex-col gap-3">
                  {RIGHT_LINKS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleJump(item.id)}
                      className="text-left text-xl sm:text-2xl font-medium tracking-[-0.02em] text-white/65 transition-colors hover:text-white cursor-pointer"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Bottom Divider + Contact & Socials */}
              <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-white/14 pt-5">
                <div className="space-y-0.5 text-xs text-white/75">
                  <p>concierge@navgenie.in</p>
                  <p className="text-white/55">+91 (080) 4120 9800</p>
                </div>

                <div className="flex items-center gap-2">
                  {[
                    {
                      label: 'Instagram',
                      svg: (
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="3" width="18" height="18" rx="5" />
                          <circle cx="12" cy="12" r="4" />
                          <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                        </svg>
                      ),
                    },
                    {
                      label: 'LinkedIn',
                      svg: (
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
                          <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                        </svg>
                      ),
                    },
                    {
                      label: 'Facebook',
                      svg: (
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
                          <path d="M13.5 21V12.8H16.2L16.6 9.6H13.5V7.6C13.5 6.7 13.8 6.1 15.1 6.1H16.7V3.2C16.4 3.2 15.4 3.1 14.2 3.1C11.8 3.1 10.1 4.6 10.1 7.3V9.6H7.4V12.8H10.1V21H13.5Z" />
                        </svg>
                      ),
                    },
                    {
                      label: 'X',
                      svg: (
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                        </svg>
                      ),
                    },
                  ].map(({ label, svg }) => (
                    <a
                      key={label}
                      href="#section-footer"
                      onClick={(e) => {
                        e.preventDefault();
                        handleJump('section-footer');
                      }}
                      aria-label={label}
                      className="flex h-7 w-7 items-center justify-center rounded-md bg-white text-[#141414] transition-transform hover:scale-105"
                    >
                      {svg}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
