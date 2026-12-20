/**
 * Reusable SEO content engine data store (Phase 5).
 * Supports template types: "destination-hub" | "best-time" | "cost-breakup" | "itinerary-guide"
 * All unverified commercial figures use explicit [CONFIRM ...] placeholders so
 * zero fabricated prices or claims are ever published.
 */

export const SEO_GUIDES = [
  {
    slug: "kerala-trip-cost-from-pune-mumbai",
    template: "cost-breakup",
    categoryLabel: "Trip Cost Guide",
    destination: "Kerala",
    packageQuery: "Kerala",
    title: "Kerala Trip Cost from Pune & Mumbai (2026 Budget Breakdown) | CITraveller",
    metaDescription:
      "Plan your Kerala holiday budget from Pune or Mumbai. Transparent cost breakdown for flights, trains, Munnar-Thekkady-Alleppey stays, houseboats, and transfers.",
    h1: "Kerala Trip Cost from Pune & Mumbai: Complete Budget Breakdown",
    intro:
      "Planning a 4-to-6 day Kerala trip from Pune or Mumbai? Your total spend depends primarily on three choices: flights versus overnight train to Kochi (COK), 3-star versus 4-star/boutique resorts in Munnar and Thekkady, and whether you book a private Alleppey houseboat overnight or a daytime shikara cruise.",
    costTable: [
      { item: "Return Flights (Pune/Mumbai ↔ Kochi)", budget: "[CONFIRM PRICE] ₹7,500–₹12,000 pp", midRange: "[CONFIRM PRICE] ₹9,000–₹15,000 pp" },
      { item: "Hotels (4N Munnar + Thekkady + Kochi)", budget: "[CONFIRM PRICE] ₹3,000–₹4,500 / night", midRange: "[CONFIRM PRICE] ₹5,500–₹8,500 / night" },
      { item: "Alleppey Backwater Houseboat (1N with meals)", budget: "[CONFIRM PRICE] ₹8,000–₹11,000 / boat", midRange: "[CONFIRM PRICE] ₹12,000–₹18,000 / boat" },
      { item: "Private AC Sedan / Innova + Driver (5 Days)", budget: "[CONFIRM PRICE] ₹13,000–₹16,000 / cab", midRange: "[CONFIRM PRICE] ₹18,000–₹22,000 / cab" },
      { item: "Sightseeing, Spice Garden & Meals", budget: "[CONFIRM PRICE] ₹3,000–₹4,500 pp", midRange: "[CONFIRM PRICE] ₹5,000–₹7,500 pp" },
    ],
    sections: [
      {
        heading: "How to Reach Kerala from Pune and Mumbai",
        paragraphs: [
          "Direct flights from Mumbai (BOM) and Pune (PNQ) to Cochin International Airport (COK) take roughly 1 hour 50 minutes to 2 hours 10 minutes. Landing in Kochi before noon lets you drive straight up to Munnar (around 4 hours via NH85) without losing a day.",
          "If you prefer rail travel, the Netravati Express and Matsyagandha Express connect Mumbai/Panvel to Ernakulam Junction, while the Poorna Express runs from Pune. Overnight trains work well for budget groups with flexible leave.",
        ],
      },
      {
        heading: "Where You Can Save Without Sacrificing Comfort",
        paragraphs: [
          "Book a single private cab from Kochi airport for the entire loop (Kochi → Munnar → Thekkady → Alleppey → Kochi). Point-to-point local taxis cost more and require repeated coordination.",
          "Travel during shoulder months (September, early November, or February–March) for lower resort tariffs and crisp tea-estate views without peak December surcharges.",
        ],
      },
    ],
    relatedDestinations: [
      { label: "Kerala Tour Packages", to: "/destinations/kerala" },
      { label: "All Domestic Destinations", to: "/domestic-destinations" },
    ],
    relatedGuides: [
      { label: "5-Day Kerala Itinerary: Munnar, Thekkady & Alleppey", to: "/guides/kerala-5-day-itinerary-munnar-thekkady-alleppey" },
      { label: "Manali & Kasol Trip Guide", to: "/guides/manali-kasol-trip-cost-and-itinerary-guide" },
    ],
    faqs: [
      {
        question: "How many days are ideal for a first Kerala trip from Mumbai or Pune?",
        answer: "5 days / 4 nights (2N Munnar, 1N Thekkady, 1N Alleppey) is the most balanced pace. Add a 6th day if you want to include Fort Kochi or Kovalam/Varkala beaches.",
      },
      {
        question: "Are flights included in CITraveller Kerala packages?",
        answer: "Standard land packages cover hotels, private AC vehicle, breakfasts, houseboat meals, and sightseeing. Flights from Pune or Mumbai can be added on request at live airline fares.",
      },
      {
        question: "Is a private houseboat worth it for couples or families?",
        answer: "Yes — private houseboats include dedicated crew and freshly cooked Kerala meals while cruising quieter canals. If you prefer staying on land, a 2-hour shikara ride is a great alternative.",
      },
    ],
  },
  {
    slug: "best-time-to-visit-bali-from-india",
    template: "best-time",
    categoryLabel: "Best Time to Visit",
    destination: "Bali",
    packageQuery: "Bali",
    title: "Best Time to Visit Bali from India: Month-by-Month Weather & Pricing | CITraveller",
    metaDescription:
      "Find the best month to visit Bali from India. Dry vs wet season guide, Nusa Penida ferry conditions, crowd levels, and tips for couples and families.",
    h1: "Best Time to Visit Bali from India: Season-by-Season Guide",
    intro:
      "Bali sits just south of the equator, so temperatures stay warm (26°C–31°C) year-round. Instead of four seasons, Bali has a dry season (April to October) and a wet season (November to March). Choosing the right window helps you match weather, beach clarity, and flight fares from India.",
    sections: [
      {
        heading: "April to June & September to October (Best Overall Window)",
        paragraphs: [
          "These shoulder months inside the dry season deliver sunny mornings, calm seas for Nusa Penida day trips, and noticeably lighter crowds than July–August. Hotel rates in Ubud and Seminyak are also more reasonable than peak summer or Christmas week.",
        ],
      },
      {
        heading: "July & August (Peak Dry Season)",
        paragraphs: [
          "Expect low humidity, blue skies, and lively beach clubs in Canggu and Uluwatu. Because this coincides with Australian and European holidays, book pool villas and direct flights from India (Mumbai, Delhi, Bengaluru) 6–8 weeks ahead.",
        ],
      },
      {
        heading: "November to March (Wet Season — Still Workable with Smart Planning)",
        paragraphs: [
          "Rain usually arrives as heavy afternoon or evening tropical showers rather than all-day drizzle. Rice terraces in Tegallalang are at their brightest green, and luxury villas offer [CONFIRM DISCOUNT] shoulder/off-peak rates. Note that sea crossings to Nusa Penida can be choppier in January–February.",
        ],
      },
      {
        heading: "Visa & Entry Note for Indian Passport Holders",
        paragraphs: [
          "Indian citizens are eligible for Indonesia’s Visa on Arrival (VoA) or e-VoA (30 days, extendable once) plus the Bali Tourism Levy. Always verify current fee amounts and passport validity (minimum 6 months) before departure.",
        ],
      },
    ],
    relatedDestinations: [
      { label: "Bali Tour Packages", to: "/destinations/bali" },
      { label: "International Destinations", to: "/international-destinations" },
    ],
    relatedGuides: [
      { label: "6-Day Bali Honeymoon & Couples Itinerary", to: "/guides/bali-6-day-honeymoon-itinerary-from-india" },
      { label: "Kerala Trip Cost from Pune & Mumbai", to: "/guides/kerala-trip-cost-from-pune-mumbai" },
    ],
    faqs: [
      {
        question: "Which is the cheapest month to fly to Bali from India?",
        answer: "Typically February, March, and November see softer airfares from Mumbai, Delhi, and Bengaluru, excluding Diwali and long-weekend spikes. Contact us for current fare estimates.",
      },
      {
        question: "Is December a good time for a Bali honeymoon?",
        answer: "Early December is quieter and lush; late December (Christmas–New Year) is festive but commands peak villa pricing and heavy south-Bali traffic.",
      },
    ],
  },
  {
    slug: "kerala-5-day-itinerary-munnar-thekkady-alleppey",
    template: "itinerary-guide",
    categoryLabel: "Itinerary Guide",
    destination: "Kerala",
    packageQuery: "Kerala",
    title: "5-Day Kerala Itinerary: Munnar, Thekkady & Alleppey Route Plan | CITraveller",
    metaDescription:
      "Practical 5-day Kerala itinerary covering Kochi, Munnar tea estates, Thekkady wildlife & spice plantations, and an Alleppey backwater houseboat.",
    h1: "5-Day Kerala Itinerary: Munnar, Thekkady & Alleppey",
    intro:
      "This classic 5-day Kerala circuit minimizes backtracking while combining misty hill stations, spice forests, and tranquil backwaters. It starts and ends in Kochi (COK), making it effortless for weekend-extended leaves from Indian metros.",
    sections: [
      {
        heading: "Day 1: Arrive Kochi → Drive to Munnar (~130 km / 4 hrs)",
        paragraphs: [
          "Meet your driver at Cochin airport or Ernakulam station. Stop briefly at Cheeyappara and Valara waterfalls along the scenic ghat road. Check into your Munnar resort and unwind overlooking the tea valleys.",
        ],
      },
      {
        heading: "Day 2: Munnar Tea Gardens, Eravikulam & Mattupetty",
        paragraphs: [
          "Visit Eravikulam National Park (home to the Nilgiri Tahr; closed during February–March calving season), the KDHP Tea Museum, Mattupetty Dam, and Echo Point. Keep your evening free for local cardamom and tea shopping in Munnar town.",
        ],
      },
      {
        heading: "Day 3: Munnar → Thekkady (~90 km / 3 hrs)",
        paragraphs: [
          "Drive through cardamom hills to Thekkady. Tour a working spice plantation, opt for a Periyar Lake boat cruise (book official forest department slots early), and catch an evening Kathakali or Kalaripayattu performance.",
        ],
      },
      {
        heading: "Day 4: Thekkady → Alleppey Backwaters (~140 km / 4 hrs)",
        paragraphs: [
          "Descend to the palm-fringed canals of Alleppey. Board your houseboat around noon for a slow cruise past paddy fields and village embankments, with freshly prepared lunch, evening tea, and dinner served onboard.",
        ],
      },
      {
        heading: "Day 5: Alleppey → Kochi Departure (~85 km / 2–2.5 hrs)",
        paragraphs: [
          "Disembark after breakfast. If you have an evening flight, spend 2–3 hours walking through Fort Kochi’s Chinese Fishing Nets, Jew Town, and cafes before heading to Cochin airport.",
        ],
      },
    ],
    relatedDestinations: [
      { label: "Kerala Packages", to: "/destinations/kerala" },
      { label: "Explore All Tours", to: "/tours?q=Kerala" },
    ],
    relatedGuides: [
      { label: "Kerala Trip Cost from Pune & Mumbai", to: "/guides/kerala-trip-cost-from-pune-mumbai" },
      { label: "Best Time to Visit Bali from India", to: "/guides/best-time-to-visit-bali-from-india" },
    ],
    faqs: [
      {
        question: "Can we swap Thekkady for Varkala or Athirappilly?",
        answer: "Yes. CITraveller customizes every itinerary — families often add Athirappilly Falls, while couples sometimes extend by 2 nights in Varkala or Marari Beach.",
      },
      {
        question: "What is the estimated package price for this 5-day Kerala route?",
        answer: "Land package pricing starts from [CONFIRM PRICE] per person on twin sharing, depending on travel dates and 3-star vs 4-star resort category.",
      },
    ],
  },
  {
    slug: "bali-6-day-honeymoon-itinerary-from-india",
    template: "itinerary-guide",
    categoryLabel: "Itinerary Guide",
    destination: "Bali",
    packageQuery: "Bali",
    title: "6-Day Bali Honeymoon & Couples Itinerary from India | CITraveller",
    metaDescription:
      "Balanced 6-day Bali honeymoon itinerary splitting Ubud rainforest villas and Seminyak/Uluwatu beaches, plus Nusa Penida day trip and practical tips.",
    h1: "6-Day Bali Honeymoon & Couples Itinerary from India",
    intro:
      "The biggest mistake first-time Bali travellers make is staying in one town and spending 4 hours a day in traffic. Splitting your stay — 3 nights in lush Ubud plus 2 nights in coastal Seminyak, Nusa Dua, or Uluwatu — keeps drive times short and lets you experience both sides of the island.",
    sections: [
      {
        heading: "Days 1–3: Ubud (Private Pool Villa, Rice Terraces & Kintamani)",
        paragraphs: [
          "Arrive at Denpasar (DPS) and transfer straight to Ubud. Spend Day 2 exploring Tegallalang Rice Terrace, Tirta Empul holy water temple, a coffee tasting, and Kintamani volcano viewpoints. Keep Day 3 relaxed with a morning Balinese couples spa and Ubud Art Market.",
        ],
      },
      {
        heading: "Day 4: Nusa Penida West Island Day Trip",
        paragraphs: [
          "Take an early morning fast boat from Sanur harbor to Nusa Penida. Visit Kelingking Beach cliff viewpoint, Broken Beach, Angel’s Billabong, and Crystal Bay before returning to mainland Bali and checking into your south-Bali beach resort.",
        ],
      },
      {
        heading: "Days 5–6: Uluwatu Sunset, Beach Club & Departure",
        paragraphs: [
          "Visit Uluwatu Cliff Temple in the late afternoon for the Kecak Fire Dance at sunset, followed by a seafood or vegetarian dinner at Jimbaran Bay. On Day 6, enjoy a slow breakfast and last-minute shopping before your airport transfer.",
        ],
      },
    ],
    relatedDestinations: [
      { label: "Bali Tour Packages", to: "/destinations/bali" },
      { label: "International Holidays", to: "/international-destinations" },
    ],
    relatedGuides: [
      { label: "Best Time to Visit Bali from India", to: "/guides/best-time-to-visit-bali-from-india" },
      { label: "5-Day Kerala Itinerary", to: "/guides/kerala-5-day-itinerary-munnar-thekkady-alleppey" },
    ],
    faqs: [
      {
        question: "How much does a 6-day Bali honeymoon package cost from India?",
        answer: "Land packages with a private pool villa in Ubud and a 4-star beach resort start around [CONFIRM PRICE] per person excluding flights. Request a custom quote for exact dates.",
      },
      {
        question: "Is vegetarian and Indian food easy to find in Bali?",
        answer: "Yes — Ubud, Seminyak, and Kuta have extensive vegetarian cafes as well as dedicated Indian restaurants.",
      },
    ],
  },
  {
    slug: "manali-kasol-trip-cost-and-itinerary-guide",
    template: "destination-hub",
    categoryLabel: "Destination Hub",
    destination: "Himachal",
    packageQuery: "Manali",
    title: "Manali & Kasol Trip Guide: Best Time, Cost & 5-Day Itinerary | CITraveller",
    metaDescription:
      "Plan a Manali and Kasol trip with route options from Delhi/Chandigarh, snow seasons, Sissu & Atal Tunnel day trip, and budget breakdown.",
    h1: "Manali & Kasol Trip Guide: Best Time, Route & Cost Breakdown",
    intro:
      "Combining Manali’s alpine valleys with Kasol’s riverside cafes in Parvati Valley makes for one of North India’s most popular 5-to-6 day mountain trips for couples, friend groups, and workation travellers.",
    sections: [
      {
        heading: "Best Time to Visit Manali & Kasol",
        paragraphs: [
          "March to June offers pleasant daytime weather (12°C–24°C) ideal for Solang Valley, Atal Tunnel, and Sissu. December to February brings winter snow (pack heavy woollens and buffer a day for road clearances). Avoid peak July–August monsoon weeks when highway landslides can delay travel.",
        ],
      },
      {
        heading: "Suggested 5-Day Manali + Kasol Route",
        paragraphs: [
          "Day 1: Arrive Manali (overnight Volvo from Delhi or private cab from Chandigarh), explore Old Manali cafes & Hadimba Temple. Day 2: Solang Valley, Atal Tunnel, and Sissu village in Lahaul. Day 3: Naggar Castle & Vashisht Hot Springs. Day 4: Drive to Kasol (~75 km / 2.5 hrs), walk to Chalal and visit Manikaran Sahib. Day 5: Depart via Bhuntar/Chandigarh/Delhi.",
        ],
      },
      {
        heading: "Typical Budget Breakdown",
        paragraphs: [
          "Customized Manali + Kasol packages start around [CONFIRM PRICE] per person for groups and [CONFIRM PRICE] per couple for private cabs and boutique stays, depending on winter vs summer seasonality.",
        ],
      },
    ],
    relatedDestinations: [
      { label: "Himachal & Manali Packages", to: "/tours?q=Manali" },
      { label: "Group Tours", to: "/group-tours" },
    ],
    relatedGuides: [
      { label: "Kerala Trip Cost from Pune & Mumbai", to: "/guides/kerala-trip-cost-from-pune-mumbai" },
      { label: "5-Day Kerala Itinerary", to: "/guides/kerala-5-day-itinerary-munnar-thekkady-alleppey" },
    ],
    faqs: [
      {
        question: "Should we start from Delhi or Chandigarh?",
        answer: "Chandigarh cuts roughly 4–5 hours off the drive (about 6–7 hours to Manali via the Kiratpur–Nerchowk four-lane expressway), making it ideal for flyers from Pune, Mumbai, or Bengaluru.",
      },
      {
        question: "Is Rohtang Pass open year-round?",
        answer: "No — Rohtang Pass generally remains snowbound from November to May and requires an online permit when open. However, the Atal Tunnel provides year-round access to Sissu in Lahaul except during heavy snowfall closures.",
      },
    ],
  },
];

export function getSeoGuideBySlug(slug) {
  return SEO_GUIDES.find((g) => g.slug === slug) || null;
}
