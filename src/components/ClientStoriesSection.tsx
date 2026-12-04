import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Camera, Film, Sparkles, Star, X } from 'lucide-react';
import PictureRailGallery, { type PictureRailItem } from '@/components/ui/picture-rail-gallery';
import { CausticsBackground } from './CausticsBackground';

gsap.registerPlugin(ScrollTrigger);

interface ClientStoriesSectionProps {
  onActiveChange?: (active: boolean) => void;
}

const CLIENT_STORIES: PictureRailItem[] = [
  {
    id: 'udaipur-dawn',
    title: 'Dawn Over Lake Pichola',
    artist: 'Ananya & Kabir · Mumbai',
    year: '2026',
    image: '/images/stories/udaipur-4k.webp',
    aspect: 0.78,
    frame: 'oak',
    mat: true,
    drop: 0.04,
    tag: '★ 5.0 · Udaipur',
    backHeading: 'Traveller story',
    quote:
      'Every morning felt unhurried — from our private wooden boat crossing Pichola at sunrise to candlelit courtyard dinners.',
    details: ['Thar Dunes & Udaipur Palaces', '7 Days · Private Concierge', 'Verified 5.0 ★ Review'],
  },
  {
    id: 'ladakh-film',
    title: 'Crossing High Passes',
    artist: 'Rohan Verma · Bengaluru',
    year: '2026',
    image: '/images/wheel/ladakh-4k.webp',
    video: '/videos/hero-misty-highlands.mp4',
    aspect: 1.32,
    frame: 'black',
    drop: 0.14,
    tag: '▶ Film · Ladakh',
    backHeading: 'Field film & note',
    quote:
      'Our driver knew every ridge weather shift across Khardung La. Waking up beside Pangong still feels surreal.',
    details: ['Ladakh & Pangong Sky Pass', '7 Days · Expedition SUV', 'Motion Reel + Diary'],
  },
  {
    id: 'varanasi-ghats',
    title: 'Aarti Lamps Along Kashi',
    artist: 'Elena & Marco · Milan',
    year: '2026',
    image: '/images/stories/varanasi-4k.webp',
    aspect: 0.8,
    frame: 'white',
    mat: true,
    drop: 0.0,
    tag: '★ 5.0 · Varanasi',
    backHeading: 'Traveller story',
    quote:
      'Drifting past Assi Ghat at dawn while temple bells echoed across the river was the most moving hour of our lives.',
    details: ['Varanasi & Sacred Ganga Dawn', '5 Days · Heritage Scholar', 'Verified 5.0 ★ Review'],
  },
  {
    id: 'india-mosaic-film',
    title: 'Colors of Rajasthan',
    artist: 'Meera Nair · Kochi',
    year: '2026',
    image: '/images/india-reel-poster.jpg',
    video: '/videos/india-journey-reel.mp4',
    aspect: 1.38,
    frame: 'oak',
    drop: 0.08,
    tag: '▶ Film · Jaipur',
    backHeading: 'Field film & note',
    quote:
      'Zero tourist traps — just private textile ateliers, rooftop chai above Hawa Mahal, and seamless care throughout.',
    details: ['Golden Triangle Imperial', '6 Days · Boutique Havelis', 'Motion Reel + Diary'],
  },
  {
    id: 'hampi-ruins',
    title: 'Granite Boulders & Silence',
    artist: 'Vikram Sethi · Delhi',
    year: '2026',
    image: '/images/stories/hampi-4k.webp',
    aspect: 0.85,
    frame: 'black',
    mat: true,
    drop: 0.15,
    tag: '★ 4.9 · Hampi',
    backHeading: 'Traveller story',
    quote:
      'Watching sunset light hit Vijayanagara stone chariots with an architectural historian made every ruin come alive.',
    details: ['Deccan Heritage Trail', '5 Days · Private Historian', 'Verified 4.9 ★ Review'],
  },
  {
    id: 'goa-monsoon',
    title: 'Golden Palms & Slow Tides',
    artist: 'Sophia Chen · Singapore',
    year: '2026',
    image: '/images/stories/goa-4k.webp',
    aspect: 1.15,
    frame: 'white',
    drop: 0.02,
    tag: '★ 5.0 · Goa',
    backHeading: 'Traveller story',
    quote:
      'NavGenie found us a restored 19th-century Portuguese villa tucked behind quiet coves — pure coastal calm.',
    details: ['Konkan & Heritage Goa', '4 Days · Coastal Villa', 'Verified 5.0 ★ Review'],
  },
];

const HEADER_AVATARS = [
  '/images/avatars/traveller-1.webp',
  '/images/avatars/traveller-2.webp',
  '/images/avatars/traveller-3.webp',
  '/images/avatars/traveller-4.webp',
];

export function ClientStoriesSection({ onActiveChange }: ClientStoriesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [allStoriesOpen, setAllStoriesOpen] = useState(false);

  // Keep Navbar in crisp light theme across Section 7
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

  useEffect(() => {
    if (!allStoriesOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAllStoriesOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [allStoriesOpen]);

  return (
    <section
      ref={sectionRef}
      id="section-stories"
      aria-label="What Our Travellers Say"
      className="relative isolate z-30 bg-[#f4f5f8] text-[#14161a] pt-20 sm:pt-24 pb-14 sm:pb-20 overflow-x-clip"
    >
      {/* Same Studio Alabaster & Warm Sunlit Off-White Caustics Background */}
      <CausticsBackground className="absolute inset-0 -z-10 pointer-events-none" />
      <div
        className="absolute inset-x-0 top-0 h-24 -z-10 pointer-events-none bg-gradient-to-b from-[#f4f5f8]/85 via-[#f4f5f8]/40 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-24 -z-10 pointer-events-none bg-gradient-to-t from-[#f4f5f8] to-transparent"
        aria-hidden="true"
      />

      {/* Editorial Header Matching Reference Layout */}
      <div className="relative z-10 mx-auto max-w-[1360px] px-6 sm:px-12 lg:px-16 mb-6 sm:mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#14161a]/12 bg-white/90 px-4 py-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] mb-5">
          <Sparkles className="h-3.5 w-3.5 text-[#f39419]" strokeWidth={1.8} />
          <span className="font-s3-sans text-xs font-medium text-[#14161a]/80">
            What Our Travellers Say
          </span>
          <Sparkles className="h-3.5 w-3.5 text-[#f39419]" strokeWidth={1.8} />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <h2
              className="font-s3-sans font-semibold tracking-[-0.035em] leading-[1.04] text-[#14161a]"
              style={{ fontSize: 'clamp(36px, 4.6vw, 62px)' }}
            >
              Stories That{' '}
              <span className="font-s3-display italic font-medium">Come</span>
              <span className="block">Back With Every Journey</span>
            </h2>

            <div className="mt-7 flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() => setAllStoriesOpen(true)}
                className="group inline-flex items-center gap-3 rounded-full bg-[#14161a] pl-6 pr-2 py-2 font-s3-sans text-sm font-medium text-white shadow-[0_12px_30px_rgba(13,17,24,0.16)] hover:bg-[#f39419] transition-colors cursor-pointer"
              >
                <span>See All Travellers Stories</span>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#14161a] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>

              <button
                type="button"
                onClick={() => setAllStoriesOpen(true)}
                className="inline-flex items-center gap-2 font-s3-sans text-sm font-medium text-[#c26d12] underline decoration-[#c26d12]/40 underline-offset-4 hover:text-[#14161a] hover:decoration-[#14161a] transition-colors cursor-pointer"
              >
                <Camera className="h-4 w-4" />
                <span>Instagram Stories</span>
              </button>
            </div>
          </div>

          {/* 4.9 / 5.0 Avatar Social Proof Cluster */}
          <div className="flex flex-col items-start lg:items-end">
            <div className="flex -space-x-2.5 mb-3">
              {HEADER_AVATARS.map((src, i) => (
                <img
                  key={src}
                  src={src}
                  alt={`NavGenie traveller ${i + 1}`}
                  loading="lazy"
                  className="h-10 w-10 rounded-full border-2 border-white object-cover shadow-sm"
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <span className="font-s3-sans text-base font-semibold text-[#14161a] tabular-nums">
                4.9/5.0
              </span>
              <div className="flex items-center gap-0.5" aria-label="4.9 out of 5 stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-[#f39419] text-[#f39419]" />
                ))}
              </div>
            </div>
            <p className="mt-1 font-s3-sans text-xs text-[#14161a]/60">
              Based on 2K+ reviews worldwide
            </p>
          </div>
        </div>
      </div>

      {/* Full-Width Interactive Swinging Photo & Video Picture Rail */}
      <PictureRailGallery
        items={CLIENT_STORIES}
        caption="Brush along the rail to light a story, drag frames to slide, or lift any frame to read the back."
        autoplay
        interval={2900}
      />

      {/* Full Traveller Stories Grid Modal */}
      {allStoriesOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="All Traveller Stories"
          className="fixed inset-0 z-[95] flex items-center justify-center bg-black/55 backdrop-blur-md p-4 sm:p-8"
          onClick={() => setAllStoriesOpen(false)}
        >
          <div
            className="relative max-h-[88vh] w-full max-w-5xl overflow-y-auto rounded-[28px] border border-[#14161a]/10 bg-[#f4f5f8] p-6 sm:p-10 text-[#14161a] shadow-[0_32px_90px_rgba(0,0,0,0.3)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setAllStoriesOpen(false)}
              aria-label="Close all stories"
              className="sticky float-right top-0 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#14161a]/12 bg-white text-[#14161a]/75 hover:bg-[#14161a] hover:text-white transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#14161a]/10 bg-white px-3.5 py-1 font-mono-coord text-[10.5px] uppercase tracking-[0.2em] text-[#c26d12]">
              Verified Stories · 4.9 ★
            </span>
            <h3 className="font-s3-sans mt-3 text-2xl sm:text-4xl font-semibold tracking-tight">
              Stories That{' '}
              <span className="font-s3-display italic font-medium">Come</span> Back
            </h3>

            <div className="mt-7 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {CLIENT_STORIES.map((story) => (
                <article
                  key={story.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-[#14161a]/10 bg-white shadow-[0_8px_24px_rgba(20,22,26,0.06)]"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#14161a]">
                    {story.video ? (
                      <>
                        <video
                          src={story.video}
                          poster={story.image}
                          autoPlay
                          loop
                          muted
                          playsInline
                          preload="metadata"
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-1 font-mono-coord text-[10px] uppercase tracking-wider text-white backdrop-blur-sm">
                          <Film className="h-3 w-3 text-[#f39419]" />
                          Film
                        </span>
                      </>
                    ) : (
                      <img
                        src={story.image}
                        alt={story.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <span className="font-mono-coord text-[10px] uppercase tracking-[0.18em] text-[#c26d12]">
                      {story.tag}
                    </span>
                    <h4 className="font-s3-sans mt-1.5 text-lg font-semibold text-[#14161a]">
                      {story.title}
                    </h4>
                    <p className="font-s3-display italic mt-2 flex-1 text-[15px] leading-relaxed text-[#14161a]/75">
                      &ldquo;{story.quote}&rdquo;
                    </p>
                    <p className="mt-4 border-t border-[#14161a]/8 pt-3 font-s3-sans text-xs font-medium text-[#14161a]/60">
                      {story.artist}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
