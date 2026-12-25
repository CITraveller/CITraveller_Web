/**
 * Reusable destination-level SEO & content registry.
 *
 * - Keeps destination pages dynamic and CMS-driven: CMS fields from the backend
 *   API take priority where customised, while rich structured sections (sub-destinations,
 *   travel categories, traveller guide, FAQs, and resilient fallback metadata) elevate
 *   priority destination hubs without ever leaking one destination's content to another.
 * - Never fabricate prices, ratings, review counts, or fake offers.
 */

export const DESTINATION_SEO_PROFILES = {
  kerala: {
    slug: "kerala",
    name: "Kerala",
    country: "India",
    destinationType: "Domestic",
    parentHub: { name: "Domestic Tours", path: "/domestic-destinations" },
    seoTitle: "Kerala Tour Packages – Best Kerala Holiday Deals | CITraveller",
    metaDescription:
      "Explore Kerala tour packages with CITraveller. Discover Munnar, Alleppey, Wayanad and Kochi with customised family, honeymoon and holiday packages.",
    h1: "Kerala Tour Packages – Explore God's Own Country",
    canonicalPath: "/destinations/kerala",
    keywords:
      "Kerala Tour Packages, Kerala Holiday Packages, Kerala Trip Packages, Kerala Family Tour Packages, Kerala Honeymoon Packages, Kerala Travel Packages, Munnar Tour Packages, Alleppey Tour Packages, Wayanad Tour Packages, Kerala Packages from Mumbai, Kerala Packages from Delhi, Kerala Packages from Bangalore, Kerala Packages from Pune",
    heroIntro:
      "Discover misty tea estates in Munnar, private houseboat stays in Alleppey, wildlife trails in Thekkady, and golden beaches in Kovalam and Varkala—crafted into flexible, customised Kerala holiday packages.",
    fallbackImage: "1779817195140-0ydqn9.jpg",
    waMessage:
      "Hi CITraveller! I am looking for customised Kerala tour packages. Please share itinerary and price options.",
    subDestinations: [
      {
        name: "Munnar",
        tagline: "Rolling tea gardens, Eravikulam National Park & cool misty valleys",
        image: "1784300240544-8gmtty.jpg",
        href: "/tours?q=Munnar",
        alt: "Munnar tea plantations and misty hills in Kerala",
      },
      {
        name: "Alleppey",
        tagline: "Overnight private houseboats & serene palm-lined backwater canals",
        image: "1779871346046-sztx2n.jpg",
        href: "/tours?q=Alleppey",
        alt: "Alleppey backwaters houseboat cruise in Kerala",
      },
      {
        name: "Wayanad",
        tagline: "Spice plantations, Edakkal Caves, waterfalls & misty rainforests",
        image: "1779870751482-4jml9h.jpg",
        href: "/tours?q=Wayanad",
        alt: "Wayanad lush green forests and hills in Kerala",
      },
      {
        name: "Kochi",
        tagline: "Fort Kochi heritage streets, Chinese fishing nets & coastal cafes",
        image: "1780412261289-fa2ytl.jpg",
        href: "/tours?q=Kochi",
        alt: "Kochi coastal heritage and cultural landmarks in Kerala",
      },
      {
        name: "Thekkady",
        tagline: "Periyar Wildlife Sanctuary boat safaris, spice walks & bamboo rafting",
        image: "1784300240488-e7laxe.png",
        href: "/tours?q=Thekkady",
        alt: "Thekkady green hills and Periyar forest landscape in Kerala",
      },
      {
        name: "Kovalam",
        tagline: "Crescent beaches, lighthouse views & Ayurvedic coastal resorts",
        image: "1780408584886-nfkxos.jpg",
        href: "/tours?q=Kovalam",
        alt: "Kovalam coastline and tropical beach resorts in Kerala",
      },
      {
        name: "Varkala",
        tagline: "Dramatic red coastal cliffs, sunset cafes & tranquil beach stays",
        image: "1780472576768-x4i4ye.jpg",
        href: "/tours?q=Varkala",
        alt: "Varkala coastal scenery and Arabian Sea views in Kerala",
      },
    ],
    travelCategories: [
      {
        title: "Kerala Honeymoon Packages",
        description: "Private pool villas in Munnar, candlelit Alleppey houseboat cruises, and romantic beach sunsets.",
        href: "/tours?q=Kerala&category=Honeymoon",
      },
      {
        title: "Kerala Family Tour Packages",
        description: "Comfortable pacing, kid-friendly wildlife safaris in Thekkady, and spacious resorts for all ages.",
        href: "/tours?q=Kerala&category=Family",
      },
      {
        title: "Kerala Group Tours",
        description: "Well-coordinated group departures for friends, extended families, and club outings.",
        href: "/group-tours",
      },
      {
        title: "Kerala Luxury Packages",
        description: "5-star heritage resorts, premium private houseboats, chauffeur-driven SUVs, and Ayurvedic retreats.",
        href: "/tours?q=Kerala&sort=price_desc",
      },
      {
        title: "Kerala Budget Tour Packages",
        description: "Handpicked 3-star stays, reliable private transfers, and value-focused sightseeing itineraries.",
        href: "/tours?q=Kerala&sort=price_asc",
      },
    ],
    guideSections: [
      {
        id: "about-kerala",
        heading: "About Kerala",
        paragraphs: [
          "Tucked between the Western Ghats and the Arabian Sea, Kerala earns its title as God's Own Country by packing extraordinary geographic variety into short, scenic drives. Within a single 5-to-7-day holiday, you can wake up in cool emerald tea estates in Munnar, spot elephants along Periyar Lake in Thekkady, drift through coconut-fringed canals on a traditional Kettuvallam houseboat in Alleppey, and unwind beside the ocean in Kovalam or Varkala.",
          "Beyond its landscapes, Kerala stands out for warm hospitality, clean and reliable road infrastructure, authentic Ayurvedic wellness traditions, and vibrant performing arts such as Kathakali and Kalaripayattu. Because every traveller's pace differs, our Kerala travel packages are fully customisable—whether you are flying in from Mumbai, Pune, Delhi, or Bangalore.",
        ],
      },
      {
        id: "best-time-to-visit-kerala",
        heading: "Best Time to Visit Kerala",
        subsections: [
          {
            title: "Winter (October to February) – Peak Season",
            text: "Pleasant temperatures between 18°C and 30°C with clear skies and low humidity make this the most popular window for Kerala honeymoon packages, family vacations, backwater cruises, and beach stays. Book early for December and New Year dates.",
          },
          {
            title: "Summer (March to May) – Hill Station Escape",
            text: "While coastal towns get warm, hill stations like Munnar, Wayanad, and Thekkady stay refreshingly cool (16°C–25°C) with lighter crowds and better hotel availability.",
          },
          {
            title: "Monsoon (June to September) – Ayurveda & Lush Greenery",
            text: "Monsoon showers turn waterfalls and spice plantations vivid green. This is the traditional season for Ayurvedic rejuvenation therapies and quieter, value-priced Kerala holiday packages.",
          },
        ],
      },
      {
        id: "top-places-to-visit-kerala",
        heading: "Top Places to Visit in Kerala",
        bullets: [
          "Munnar: Eravikulam National Park, Mattupetty Dam, Tea Museum, Top Station, and endless rolling tea estates.",
          "Alleppey (Alappuzha) & Kumarakom: Calm Vembanad Lake backwaters, overnight houseboats, village canoe rides, and bird sanctuaries.",
          "Thekkady: Periyar Tiger Reserve boat safari, aromatic cardamom and pepper plantations, and evening martial-arts shows.",
          "Wayanad: Edakkal Caves, Banasura Sagar Dam, Soochipara Falls, and serene misty homestays in northern Kerala.",
          "Kochi (Cochin): Historic Fort Kochi, Mattancherry Palace, Jew Town antique lane, and iconic sunset views over the Chinese fishing nets.",
          "Kovalam & Varkala: Lighthouse Beach, cliffside dining, surfing lessons, and relaxing coastal stays near Trivandrum.",
        ],
      },
      {
        id: "things-to-do-in-kerala",
        heading: "Things to Do in Kerala",
        bullets: [
          "Spend a night aboard a private Alleppey houseboat with freshly cooked traditional Kerala meals.",
          "Walk through sunrise tea plantations and taste single-estate Nilgiri & Munnar teas.",
          "Take a morning boat cruise on Periyar Lake to spot elephants, sambar deer, and water birds.",
          "Experience an authentic Ayurvedic Abhyanga massage or Shirodhara wellness session.",
          "Watch a live Kathakali dance-drama and Kalaripayattu martial-arts performance in Kochi or Thekkady.",
          "Enjoy a traditional Sadya feast served on a banana leaf alongside coastal Malabar seafood.",
        ],
      },
      {
        id: "kerala-trip-cost",
        heading: "Kerala Trip Cost",
        paragraphs: [
          "The cost of a Kerala trip depends on trip duration, hotel star category (3-star, 4-star, or 5-star luxury resorts), travel season, and whether you include a private houseboat. Typically, land-only 4N/5D to 6N/7D Kerala tour packages start around ₹18,000–₹26,000 per person for comfortable 3-star stays with private AC cab transfers and daily breakfast, while 4-star and honeymoon pool-villa itineraries range from ₹28,000 to ₹45,000+ per person.",
          "For travellers booking Kerala packages from Mumbai, Pune, Bangalore, or Delhi, direct flights into Kochi (COK) or Thiruvananthapuram (TRV) keep travel time short. Flights are quoted separately at live airline fares so you always get transparent pricing without hidden markups.",
        ],
      },
      {
        id: "ideal-duration-kerala",
        heading: "Ideal Duration for a Kerala Trip",
        bullets: [
          "4 Nights / 5 Days: Ideal for first-time visitors covering Kochi, Munnar (2N), Thekkady (1N), and Alleppey Houseboat (1N).",
          "5 Nights / 6 Days: Balanced pace adding Kovalam beach or extra leisure time in Munnar and Fort Kochi.",
          "6 Nights / 7 Days: Complete classic Kerala circuit (Munnar, Thekkady, Alleppey, Kovalam/Varkala) without rushing drives.",
          "8 to 10 Days: Best if you want to combine northern Kerala (Wayanad) with the southern backwater and beach circuit.",
        ],
      },
      {
        id: "suggested-kerala-itineraries",
        heading: "Suggested Kerala Itineraries",
        subsections: [
          {
            title: "Classic 5-Day Kerala Highlights (Kochi – Munnar – Thekkady – Alleppey)",
            text: "Day 1: Arrive in Kochi, scenic drive to Munnar via Cheeyappara Waterfalls. Day 2: Full-day Munnar tea estates, Eravikulam National Park & Mattupetty. Day 3: Drive to Thekkady, spice plantation walk & Periyar boat safari. Day 4: Check into a private Alleppey houseboat for backwater cruising. Day 5: Disembark after breakfast and depart from Kochi.",
          },
          {
            title: "Complete 7-Day God's Own Country (Munnar – Thekkady – Alleppey – Kovalam)",
            text: "Adds 2 relaxing coastal nights in Kovalam or Varkala after your Alleppey houseboat stay, with optional sightseeing to Padmanabhaswamy Temple and Poovar backwaters before flying out of Thiruvananthapuram (TRV).",
          },
        ],
      },
      {
        id: "kerala-travel-tips",
        heading: "Kerala Travel Tips",
        bullets: [
          "Airport pairing: Fly into Kochi (COK) and fly out of Thiruvananthapuram (TRV) on 6–7 day itineraries to avoid a 5-hour return drive.",
          "Pack smart layers: Carry breathable cottons for Kochi and Alleppey, plus a light jacket for cool Munnar and Wayanad evenings.",
          "Houseboat timings: Standard houseboat check-in is 12:00 PM with cruising until ~5:30 PM (boats anchor overnight by law for safety) and check-out at 9:00 AM.",
          "Advance booking: Reserve Periyar boat tickets and Eravikulam National Park entry slots early during October–January.",
        ],
      },
    ],
    faqs: [
      {
        question: "What is the average cost of a Kerala tour package?",
        answer:
          "Standard 4N/5D to 6N/7D Kerala tour packages typically start around ₹18,000 to ₹28,000 per person for 3-star hotels, daily breakfast, private AC vehicle transfers, and an Alleppey houseboat stay. Final pricing varies by travel dates, hotel category, and group size.",
      },
      {
        question: "How many days are sufficient for Kerala?",
        answer:
          "5 to 7 days is ideal to comfortably cover Munnar, Thekkady, Alleppey backwaters, and either Kochi or Kovalam beach without rushed travel. If you also want to include Wayanad, plan for 8 to 9 days.",
      },
      {
        question: "What is the best time to visit Kerala?",
        answer:
          "October to February offers the most pleasant weather for sightseeing, backwaters, and beaches. March to May is great for cooler hill stations like Munnar and Wayanad, while June to September is preferred for lush monsoon scenery and Ayurvedic wellness retreats.",
      },
      {
        question: "Which places should I visit in Kerala?",
        answer:
          "The most popular Kerala circuit includes Munnar (tea gardens), Thekkady (Periyar wildlife and spice plantations), Alleppey or Kumarakom (houseboat backwaters), Kochi (heritage and culture), and Kovalam or Varkala (beaches). Wayanad is a top pick for nature and waterfall lovers.",
      },
      {
        question: "Are Kerala honeymoon packages available?",
        answer:
          "Yes, CITraveller offers customised Kerala honeymoon packages featuring private valley-view resorts in Munnar, private AC houseboats in Alleppey, candlelit dinners, flower-bed decor, and flexible sightseeing at a relaxed couples' pace.",
      },
      {
        question: "Can I customise my Kerala holiday package?",
        answer:
          "Absolutely. Every Kerala package on CITraveller can be tailored to your departure city (Mumbai, Pune, Delhi, Bangalore, or elsewhere), preferred hotel star rating, trip duration, meal plan, and special experiences.",
      },
      {
        question: "Are hotels and transportation included in Kerala tour packages?",
        answer:
          "Yes, our packages include handpicked hotel accommodations, daily breakfast (plus all meals during the Alleppey houseboat stay), and a private air-conditioned vehicle with an experienced local driver for all transfers and sightseeing. Flights or train tickets can be added on request.",
      },
    ],
    relatedGuides: [
      {
        title: "Kerala Trip Cost from Pune & Mumbai (Budget Breakdown)",
        href: "/guides/kerala-trip-cost-from-pune-mumbai",
      },
      {
        title: "Kerala 5-Day Itinerary: Munnar, Thekkady & Alleppey",
        href: "/guides/kerala-5-day-itinerary-munnar-thekkady-alleppey",
      },
    ],
    relatedDestinations: [
      { name: "Domestic Tour Packages", href: "/domestic-destinations" },
      { name: "Himachal Tour Packages", href: "/destinations/himachal" },
      { name: "Rajasthan Tour Packages", href: "/destinations/rajasthan" },
      { name: "Andaman Tour Packages", href: "/destinations/andaman" },
      { name: "All Tour Packages", href: "/tours" },
    ],
  },
};

/**
 * Look up a reusable SEO profile by slug (case-insensitive).
 * Returns null if no custom profile exists so other destinations stay cleanly CMS-driven.
 */
export function getDestinationSeoProfile(slug = "") {
  const key = String(slug || "").trim().toLowerCase();
  return DESTINATION_SEO_PROFILES[key] || null;
}
