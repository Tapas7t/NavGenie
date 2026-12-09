# NavGenie — Travel Agency & Bespoke India Trip Planning

NavGenie is an editorial, scroll-driven web experience for a luxury travel agency and trip planning studio focused on curated journeys across India.

## Live Deployment

- **Live Website:** [https://navgenie.vercel.app/](https://navgenie.vercel.app/)

## Key Features & Sections

1. **Cabin-to-Sky Opening Film (`CabinToSkyFilmHero`):** Scroll-scrubbed flight sequence from cabin interior through sunset clouds with spatial audio synthesis and seamless descent into the main Hero.
2. **Hero Section (`HeroSection`):** Full-bleed highland landscape with a Hero-scoped Menu Box navbar, centered editorial headline, tactile `Discover India` call-to-action, and direct WhatsApp concierge toggle.
3. **Our Promise (`ManifestoCloudSection`):** Volumetric WebGL2 cloud transition leading into floating service highlights.
4. **Discover India (`DiscoverSection`):** Interactive regional showcase covering Ladakh, Spiti, Jaipur, Hampi, Kerala, and Meghalaya.
5. **Featured Tours & Full-Page Itineraries (`FeaturedToursSection`, `ExploreToursPage`, `TourDetailView`):** Interactive arc card wheel, filterable tour catalog, day-by-day expandable itinerary accordions, inclusions/exclusions breakdown, and sticky booking sidebar.
6. **How We Plan (`JourneyPlanSection`):** Interactive frosted dossier lookbook detailing the 4-stage trip-planning workflow.
7. **By The Numbers & Client Stories (`JourneyNumbersSection`, `ClientStoriesSection`):** Key travel metrics, verified traveller marquee, and story highlights.
8. **Direct Trip Planning (`WaitingForYouSection`, `WhatsAppWidget`):** Floating bottom-right WhatsApp quick-chat popover and direct WhatsApp trip-planning triggers.
9. **Cinematic Footer (`FooterSection`):** Volumetric cloud transition into a full-screen India reel with transparent navigation, curated circuits, contact details, and social links.

## Tech Stack

- **Framework:** React 19 + TypeScript
- **Build Tool:** Vite 8
- **Styling:** Tailwind CSS v4
- **Motion & Scroll:** GSAP ScrollTrigger + Lenis Smooth Scroll
- **Graphics:** Custom WebGL2 fragment shaders (clouds and mountain parallax)
- **Icons:** Lucide React

## Local Setup

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
```

## Configuration Notes

- **WhatsApp Business Number:** Update `WHATSAPP_NUMBER` in `src/components/WhatsAppWidget.tsx` using country code + digits only (no `+` or spaces).
- No API keys, private credentials, or `.env` secrets are required to run the frontend.
