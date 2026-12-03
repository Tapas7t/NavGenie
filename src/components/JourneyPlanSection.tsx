import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Compass } from 'lucide-react';
import { FolderSheet, FrostedFolderLookbook } from '@/components/ui/frosted-folder-lookbook';
import { CausticsBackground } from './CausticsBackground';

gsap.registerPlugin(ScrollTrigger);

interface JourneyPlanSectionProps {
  onActiveChange?: (active: boolean) => void;
}

const JOURNEY_STEPS: FolderSheet[] = [
  {
    image: '/images/udaipur-4k.jpg',
    alt: 'Sunset courtyard and marble palaces across Udaipur',
    code: 'Step 01',
    title: 'Tell Us Your Dream',
    detail:
      'Share where you want to go, what moves you, and how you like to travel. No form, just a conversation.',
  },
  {
    image: '/images/ladakh-4k.jpg',
    alt: 'Winding high-altitude Himalayan expedition route in Ladakh',
    code: 'Step 02',
    title: 'We Design Your Route',
    detail:
      'Your dedicated journey specialist crafts a bespoke itinerary around your exact preferences and budget.',
  },
  {
    image: '/images/jaipur-4k.jpg',
    alt: 'Precision sandstone craft and palaces of Jaipur',
    code: 'Step 03',
    title: 'Refine & Confirm',
    detail:
      'Crafted to perfection. Accommodation, guides, transfers, experiences all arranged seamlessly.',
  },
  {
    image: '/images/kerala-4k.jpg',
    alt: 'Serene backwater sunrise journey in Kerala',
    code: 'Step 04',
    title: 'Travel & Discover',
    detail:
      "Depart with full confidence. We're reachable 24/7 throughout your journey for anything you need.",
  },
];

export function JourneyPlanSection({ onActiveChange }: JourneyPlanSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [folderOpen, setFolderOpen] = useState(false);
  const [hasAutoOpened, setHasAutoOpened] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const syncViewport = () => setIsMobile(window.innerWidth < 768);
    syncViewport();
    window.addEventListener('resize', syncViewport);
    return () => window.removeEventListener('resize', syncViewport);
  }, []);

  // Keep Navbar dark charcoal smoothly while Section 5's light alabaster canvas is under the header
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 90px',
      end: 'bottom 90px',
      onToggle: (self) => onActiveChange?.(self.isActive),
    });

    return () => st.kill();
  }, [onActiveChange]);

  // Auto-unfold the frosted dossier once shortly after Section 5 enters the viewport
  useEffect(() => {
    const el = stageRef.current;
    if (!el || hasAutoOpened) return;

    let timerId = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (!visible) return;
        observer.disconnect();
        timerId = window.setTimeout(() => {
          setFolderOpen(true);
          setHasAutoOpened(true);
        }, 420);
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(timerId);
    };
  }, [hasAutoOpened]);

  return (
    <section
      ref={sectionRef}
      id="section-itinerary"
      aria-label="How We Plan Your Journey"
      className="relative isolate z-30 bg-[#f4f5f8] text-[#14161a] pt-16 sm:pt-20 pb-12 overflow-x-clip"
    >
      {/* Matching Section 4 Studio Alabaster & Warm Sunlit Off-White Caustics */}
      <CausticsBackground className="absolute inset-0 -z-10 pointer-events-none" />
      <div
        className="absolute inset-x-0 top-0 h-32 -z-10 pointer-events-none bg-gradient-to-b from-[#f4f5f8] via-[#f4f5f8]/70 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-24 -z-10 pointer-events-none bg-gradient-to-t from-[#f4f5f8] to-transparent"
        aria-hidden="true"
      />

      {/* Editorial Section Header */}
      <div className="relative z-10 mx-auto max-w-[1360px] px-6 sm:px-12 lg:px-16 mb-4 sm:mb-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#14161a]/12 bg-white px-4 py-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] mb-5">
          <Compass className="h-3.5 w-3.5 text-[#f39419]" strokeWidth={1.8} />
          <span className="font-s3-sans text-xs font-medium text-[#14161a]/80">
            Journey Planning
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h2
            className="font-s3-sans font-semibold tracking-[-0.035em] leading-[1.04] text-[#14161a]"
            style={{ fontSize: 'clamp(36px, 4.6vw, 62px)' }}
          >
            How We Plan Your{' '}
            <span className="font-s3-display italic font-medium text-[#c26d12]">
              Journey?
            </span>
          </h2>

          <p className="font-s3-sans max-w-md lg:text-right text-[14.5px] sm:text-[15.5px] leading-[1.6] text-[#14161a]/65">
            Four deliberate stages from first conversation to 24/7 concierge care — click the dossier or any card to fold &amp; unfold.
          </p>
        </div>
      </div>

      {/* Interactive Frosted Folder Stage */}
      <div ref={stageRef} className="relative z-10 w-full">
        <FrostedFolderLookbook
          title="HOW WE PLAN"
          subtitle="Your Journey · 4 Steps"
          line="Private Concierge · India"
          footer="Dossier · NavGenie"
          wordmark="NAVG"
          sheets={JOURNEY_STEPS}
          openLabel="Open Journey File"
          closeLabel="Close File"
          tint="#f39419"
          paper="#ffffff"
          background="transparent"
          lightSurface
          open={folderOpen}
          onOpenChange={(next) => {
            setHasAutoOpened(true);
            setFolderOpen(next);
          }}
          onSheetClick={() => {
            setHasAutoOpened(true);
            setFolderOpen(false);
          }}
          height={isMobile ? '780px' : '670px'}
        />
      </div>
    </section>
  );
}
