import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';

interface NavbarProps {
  visible: boolean;
  lightTheme?: boolean;
  onScrollTo: (targetId: string) => void;
}

const NAV_ITEMS = [
  { label: 'Discover', id: 'section-discover' },
  { label: 'Tours', id: 'section-routes' },
  { label: 'Plan', id: 'section-itinerary' },
  { label: 'Numbers', id: 'section-numbers' },
  { label: 'Stories', id: 'section-stories' },
] as const;

export function Navbar({ visible, lightTheme = false, onScrollTo }: NavbarProps) {
  const [activeId, setActiveId] = useState<string>('section-hero');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const ids = ['section-hero', ...NAV_ITEMS.map((i) => i.id), 'section-footer'];
    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      const probeY = window.innerHeight * 0.35;
      let current = 'section-hero';
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) current = id;
      }
      setActiveId((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handleJump = (id: string) => {
    setMobileOpen(false);
    onScrollTo(id);
  };

  return (
    <header
      className="pointer-events-none fixed top-3.5 left-0 right-0 z-40 flex flex-col items-center px-4 sm:px-6 transition-all duration-500"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(-14px)',
      }}
    >
      {/* Compact Floating Glass Bar */}
      <div
        className={`flex w-full max-w-[920px] items-center justify-between gap-3 rounded-full border px-3.5 py-1.5 backdrop-blur-xl transition-colors duration-300 ${
          visible ? 'pointer-events-auto' : 'pointer-events-none'
        } ${
          lightTheme
            ? 'border-[#0d1118]/12 bg-white/80 text-[#0d1118] shadow-[0_10px_30px_-10px_rgba(13,17,24,0.14)]'
            : 'border-white/14 bg-[#0b0e16]/72 text-[#f4f1ea] shadow-[0_12px_32px_-10px_rgba(0,0,0,0.55)]'
        }`}
      >
        {/* Left: Compact Brand Logo */}
        <button
          type="button"
          onClick={() => handleJump('section-hero')}
          className="flex shrink-0 items-center gap-2 pl-1 text-left cursor-pointer"
          aria-label="NavGenie Home"
        >
          <img
            src={lightTheme ? '/images/navgenie-logo-navy.png' : '/images/navgenie-logo-white.png'}
            alt="NavGenie"
            className="h-6 w-auto object-contain transition-opacity duration-300"
          />
        </button>

        {/* Center: Compact Section Links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJump(item.id)}
                className={`rounded-full px-3 py-1 text-[12.5px] font-medium tracking-[-0.01em] transition-all cursor-pointer ${
                  isActive
                    ? lightTheme
                      ? 'bg-[#0d1118] text-white'
                      : 'bg-white/16 text-white'
                    : lightTheme
                      ? 'text-[#0d1118]/68 hover:bg-[#0d1118]/6 hover:text-[#0d1118]'
                      : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Compact CTA + Mobile Menu Toggle */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleJump('section-discover')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer ${
              lightTheme
                ? 'bg-[#0d1118] text-white hover:bg-[#c26d12]'
                : 'bg-white text-[#07080c] hover:bg-[#f4f1ea]/90'
            }`}
          >
            <span>Start Journey</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-full border md:hidden transition-colors cursor-pointer ${
              lightTheme
                ? 'border-[#0d1118]/14 text-[#0d1118] hover:bg-[#0d1118]/6'
                : 'border-white/16 text-white hover:bg-white/10'
            }`}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Compact Dropdown */}
      {mobileOpen && visible && (
        <nav
          aria-label="Mobile navigation"
          className={`pointer-events-auto mt-2 flex w-full max-w-[360px] flex-col gap-1 rounded-2xl border p-2 backdrop-blur-xl md:hidden ${
            lightTheme
              ? 'border-[#0d1118]/12 bg-white/92 text-[#0d1118] shadow-xl'
              : 'border-white/14 bg-[#0b0e16]/90 text-[#f4f1ea] shadow-2xl'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleJump(item.id)}
                className={`flex items-center justify-between rounded-xl px-3.5 py-2 text-left text-[13px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? lightTheme
                      ? 'bg-[#0d1118] text-white'
                      : 'bg-white/15 text-white'
                    : lightTheme
                      ? 'text-[#0d1118]/75 hover:bg-[#0d1118]/6'
                      : 'text-white/75 hover:bg-white/10'
                }`}
              >
                <span>{item.label}</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
}
