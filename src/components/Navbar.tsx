import { ArrowUpRight } from 'lucide-react';

interface NavbarProps {
  visible: boolean;
  lightTheme?: boolean;
  onScrollTo: (targetId: string) => void;
}

export function Navbar({ visible, lightTheme = false, onScrollTo }: NavbarProps) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 h-[76px] flex items-center justify-between px-6 sm:px-12 transition-all duration-500"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(-16px)',
        pointerEvents: visible ? 'auto' : 'none',
        background: lightTheme
          ? 'linear-gradient(180deg, rgba(244, 241, 234, 0.9) 0%, rgba(244, 241, 234, 0) 100%)'
          : 'linear-gradient(180deg, rgba(7, 8, 12, 0.78) 0%, rgba(7, 8, 12, 0) 100%)',
      }}
    >
      {/* Left: Brand Identity */}
      <button
        type="button"
        onClick={() => onScrollTo('section-hero')}
        className="flex items-center gap-3 text-left cursor-pointer group"
      >
        <img
          src={lightTheme ? '/images/navgenie-logo-navy.png' : '/images/navgenie-logo-white.png'}
          alt="NavGenie"
          className="h-7 sm:h-8 w-auto object-contain transition-opacity duration-300"
        />
        <span
          className={`hidden sm:inline-block rounded-full border px-2.5 py-0.5 font-mono-coord text-[10px] tracking-[0.18em] transition-colors ${
            lightTheme
              ? 'border-[#0d1118]/18 bg-[#0d1118]/5 text-[#0d1118]/65'
              : 'border-white/15 bg-white/5 text-white/60'
          }`}
        >
          INDIA
        </span>
      </button>

      {/* Center: Roadmap Navigation */}
      <nav
        aria-label="Primary navigation"
        className={`hidden md:flex items-center gap-8 text-[13px] font-medium transition-colors ${
          lightTheme ? 'text-[#0d1118]/70' : 'text-white/70'
        }`}
      >
        {[
          { label: 'Discover', id: 'section-discover' },
          { label: 'Tours', id: 'section-routes' },
          { label: 'Itinerary', id: 'section-itinerary' },
          { label: 'AI Companion', id: 'section-companion' },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onScrollTo(item.id)}
            className={`transition-colors cursor-pointer ${
              lightTheme ? 'hover:text-[#0d1118]' : 'hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {/* Right: Primary Nav CTA */}
      <button
        type="button"
        onClick={() => onScrollTo('section-discover')}
        className={`inline-flex items-center gap-2 rounded-full border backdrop-blur-md px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
          lightTheme
            ? 'border-[#0d1118]/20 bg-[#0d1118] text-[#f4f1ea] hover:bg-[#c26d12] hover:border-[#c26d12]'
            : 'border-white/20 bg-white/10 text-white hover:bg-white hover:text-[#07080c]'
        }`}
      >
        <span>Start Journey</span>
        <ArrowUpRight className="h-3.5 w-3.5" />
      </button>
    </header>
  );
}
