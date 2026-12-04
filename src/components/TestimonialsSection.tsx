import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { TestimonialMarquee, type TestimonialItem } from '@/components/ui/testimonial-marquee';
import { CausticsBackground } from './CausticsBackground';

gsap.registerPlugin(ScrollTrigger);

interface TestimonialsSectionProps {
  onActiveChange?: (active: boolean) => void;
}

const INDIA_TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'arjun-mehta',
    name: 'Arjun Mehta',
    role: 'Adventure Seeker · Mumbai',
    avatar: '/images/avatars/traveller-2.webp',
    quote:
      'Crossing Khardung La at dawn felt effortless because every acclimatization stop and mountain lodge was timed to perfection.',
  },
  {
    id: 'ayesha-khan',
    name: 'Ayesha Khan',
    role: 'Honeymoon Couple · Toronto',
    avatar: '/images/avatars/traveller-1.webp',
    quote:
      'Our Udaipur lake palace stay was pure magic — private twilight boats on Pichola and warm hospitality at every turn.',
  },
  {
    id: 'isabella-rossi',
    name: 'Isabella Rossi',
    role: 'Cultural Explorer · Milan',
    avatar: '/images/avatars/traveller-3.webp',
    quote:
      'The Jaipur and Hampi heritage trail was rich with living history. Every scholar-guide opened doors we would never have found alone.',
  },
  {
    id: 'sophia-martinez',
    name: 'Sophia Martinez',
    role: 'Luxury Traveller · Barcelona',
    avatar: '/images/avatars/traveller-3.webp',
    quote:
      'Every detail of our Kerala backwater and Munnar tea ridge trip was handled seamlessly from airport pickup to our private houseboat.',
  },
  {
    id: 'noah-williams',
    name: 'Noah Williams',
    role: 'First-Time Traveller · New York',
    avatar: '/images/avatars/traveller-4.webp',
    quote:
      'First time in India and I never felt overwhelmed once. From Varanasi dawn ghats to Agra marble courtyards, everything flowed.',
  },
  {
    id: 'ethan-brown',
    name: 'Ethan Brown',
    role: 'Photography Traveller · London',
    avatar: '/images/avatars/traveller-2.webp',
    quote:
      'We chased golden hour across Jaisalmer dunes and Meghalaya root bridges — NavGenie knew the exact quiet trails away from crowds.',
  },
  {
    id: 'daniel-carter',
    name: 'Daniel Carter',
    role: 'Family Traveller · Sydney',
    avatar: '/images/stories/family-jaipur.webp',
    quote:
      'Three generations travelling across Rajasthan together with zero stress. Our daughter still talks about feeding peacocks in the courtyard.',
  },
  {
    id: 'meera-kapoor',
    name: 'Meera Kapoor',
    role: 'Family Escape · Chandigarh',
    avatar: '/images/stories/family-kerala.webp',
    quote:
      'Floating along serene Kerala lagoons with our parents and kids was unforgettable — quiet pacing, great food, and 24/7 care.',
  },
  {
    id: 'hiroshi-tanaka',
    name: 'Hiroshi Tanaka',
    role: 'Repeat Traveller · Tokyo',
    avatar: '/images/avatars/traveller-4.webp',
    quote:
      'My third circuit with NavGenie across India. From coastal Goa villas to Himalayan passes, their local team always delivers.',
  },
];

export function TestimonialsSection({ onActiveChange }: TestimonialsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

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

  return (
    <section
      ref={sectionRef}
      id="section-testimonials"
      aria-label="Traveller Testimonials"
      className="relative isolate z-30 bg-[#f4f5f8] text-[#09090B] pt-24 sm:pt-28 pb-24 sm:pb-32 overflow-x-clip"
    >
      {/* Matching Studio Alabaster & Warm Sunlit Off-White Caustics Background */}
      <CausticsBackground className="absolute inset-0 -z-10 pointer-events-none" />
      <div
        className="absolute inset-x-0 top-0 h-24 -z-10 pointer-events-none bg-gradient-to-b from-[#f4f5f8]/85 via-[#f4f5f8]/40 to-transparent"
        aria-hidden="true"
      />
      <div
        className="absolute inset-x-0 bottom-0 h-24 -z-10 pointer-events-none bg-gradient-to-t from-[#f4f5f8] to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-[1360px] px-6 sm:px-12 lg:px-16">
        <div className="mb-10 sm:mb-12 flex flex-col items-center text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#14161a]/12 bg-white/90 px-4 py-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.03)] mb-5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#f39419]" />
            <span className="font-s3-sans text-xs font-medium text-[#14161a]/80">
              Verified Reviews
            </span>
          </div>
          <h2
            className="font-s3-sans font-semibold tracking-[-0.035em] leading-[1.06] text-[#09090B]"
            style={{ fontSize: 'clamp(34px, 4.4vw, 56px)' }}
          >
            Words From{' '}
            <span className="font-s3-display italic font-medium">Every</span>{' '}
            Corner
          </h2>
        </div>

        <TestimonialMarquee items={INDIA_TESTIMONIALS} height="620px" />
      </div>
    </section>
  );
}
