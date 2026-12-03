import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Compass } from 'lucide-react';
import { FolderSheet, FrostedFolderLookbook } from '@/components/ui/frosted-folder-lookbook';
import { CustomTourModal } from './TourDossierModal';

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
    alt: 'Precision Sandstone craft and palaces of Jaipur',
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

export function JourneyPlanSection() {
  const stageRef = useRef<HTMLDivElement>(null);
  const [folderOpen, setFolderOpen] = useState(false);
  const [hasAutoOpened, setHasAutoOpened] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState<string | undefined>(undefined);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const syncViewport = () => setIsMobile(window.innerWidth < 768);
    syncViewport();
    window.addEventListener('resize', syncViewport);
    return () => window.removeEventListener('resize', syncViewport);
  }, []);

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

  const handleSheetClick = (sheet: FolderSheet) => {
    setSelectedPrompt(`${sheet.code} — ${sheet.title}`);
    setCustomOpen(true);
  };

  return (
    <section
      id="section-itinerary"
      aria-label="How We Plan Your Journey"
      className="relative z-30 bg-[#07080c] text-[#f5efe4] border-t border-white/10 pt-20 sm:pt-24 pb-12 overflow-x-clip"
    >
      {/* Editorial Section Header */}
      <div className="mx-auto max-w-[1360px] px-6 sm:px-12 lg:px-16 mb-6 sm:mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#f39419]/30 bg-[#f39419]/10 px-4 py-1.5 mb-5">
          <Compass className="h-3.5 w-3.5 text-[#f39419]" strokeWidth={1.8} />
          <span className="font-mono-coord text-[11px] uppercase tracking-[0.22em] text-[#f39419]">
            05 · Journey Planning
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h2
            className="font-s3-sans font-semibold tracking-[-0.035em] leading-[1.04] text-white"
            style={{ fontSize: 'clamp(36px, 4.6vw, 62px)' }}
          >
            How We Plan Your{' '}
            <span className="font-s3-display italic font-medium text-[#f39419]">
              Journey?
            </span>
          </h2>

          <div className="flex flex-col items-start lg:items-end gap-4 max-w-md lg:text-right">
            <p className="font-s3-sans text-[14.5px] sm:text-[15.5px] leading-[1.6] text-white/65">
              Four deliberate stages from first conversation to 24/7 concierge care — click the dossier or any card to begin yours.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedPrompt('Tell Us Your Dream — Private Consultation');
                setCustomOpen(true);
              }}
              className="group inline-flex items-center gap-3 rounded-full bg-[#f39419] pl-6 pr-2 py-2 font-s3-sans text-sm font-semibold text-[#07080c] shadow-[0_12px_32px_rgba(243,148,25,0.26)] hover:bg-white transition-colors cursor-pointer"
            >
              <span>Start Planning</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#07080c] text-white transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Frosted Folder Stage */}
      <div ref={stageRef} className="w-full">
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
          paper="#f7f4ee"
          background="#07080c"
          open={folderOpen}
          onOpenChange={(next) => {
            setHasAutoOpened(true);
            setFolderOpen(next);
          }}
          onSheetClick={handleSheetClick}
          height={isMobile ? '780px' : '670px'}
        />
      </div>

      {/* Custom Consultation Modal */}
      <CustomTourModal
        open={customOpen}
        initialTourTitle={selectedPrompt}
        onClose={() => setCustomOpen(false)}
      />
    </section>
  );
}
