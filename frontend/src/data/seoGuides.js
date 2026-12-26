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
      { item: "Return Flights (Pune/Mumbai ↔ Kochi)", budget: "Varies by airline & booking window", midRange: "Direct morning flights (quoted on request)" },
      { item: "Hotels (4N Munnar + Thekkady + Kochi)", budget: "3-Star hillside & town stays (seasonal)", midRange: "4-Star / boutique resorts (seasonal)" },
      { item: "Alleppey Backwater Houseboat (1N with meals)", budget: "Deluxe private AC houseboat", midRange: "Premium / luxury private houseboat" },
      { item: "Private AC Sedan / Innova + Driver (5 Days)", budget: "Private AC Sedan for full loop", midRange: "Private AC Innova / Crysta for full loop" },
      { item: "Sightseeing, Spice Garden & Meals", budget: "Park entry tickets & local meals", midRange: "Guided walks, Kathakali & spice tours" },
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
          "Rain usually arrives as heavy afternoon or evening tropical showers rather than all-day drizzle. Rice terraces in Tegallalang are at their brightest green, and luxury villas typically offer softer shoulder-season rates. Note that sea crossings to Nusa Penida can be choppier in January–February.",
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
    title: "5-Day Kerala Itinerary: Munnar, Thekkady & Alleppey | CITraveller",
    metaDescription:
      "Plan a 5-day Kerala trip covering Munnar, Thekkady and Alleppey. Explore sightseeing, travel distances, houseboat experiences and practical travel tips.",
    h1: "5-Day Kerala Itinerary: Munnar, Thekkady & Alleppey",
    intro:
      "Discover Kerala's beautiful tea plantations, spice gardens and peaceful backwaters with this practical five-day travel itinerary covering Munnar, Thekkady and Alleppey.",
    coverImage: "1784300240544-8gmtty.jpg",
    coverImageAlt: "Lush Munnar tea plantations in Kerala along the 5-day Munnar, Thekkady and Alleppey route",
    author: "CITraveller Editorial Team",
    datePublished: "2026-05-15",
    dateModified: "2026-12-25",
    tripOverview: {
      duration: "5 Days / 4 Nights",
      destinations: "Munnar, Thekkady, Alleppey",
      startPoint: "Kochi",
      endPoint: "Kochi",
      travelStyle: "Nature, sightseeing and backwaters",
      idealTravellers: "Couples, families and leisure travellers",
    },
    overviewParagraphs: [
      "This classic 5-day Kerala circuit minimises backtracking while bringing together three distinct sides of God's Own Country: misty tea-covered hills in Munnar, aromatic spice forests and Periyar wildlife in Thekkady, and calm palm-lined canals in Alleppey.",
      "Starting and ending in Kochi (Cochin International Airport / Ernakulam railway stations), the loop keeps daily drives manageable so you spend your energy enjoying viewpoints, boat safaris, and unhurried evenings rather than sitting in transit.",
    ],
    days: [
      {
        dayNumber: "01",
        anchorId: "day-1",
        tocLabel: "Day 1 – Kochi to Munnar",
        title: "Kochi to Munnar – Scenic Mountain Journey",
        destination: "Munnar",
        image: "1784300240488-e7laxe.png",
        imageAlt: "Winding green hill road leading from Kochi to Munnar in Kerala",
        routeFrom: "Kochi",
        routeTo: "Munnar",
        distance: "Approx. 130 km",
        drivingTime: "Approx. 4 hours",
        description:
          "Meet your driver at Cochin International Airport (COK) or Ernakulam railway station and begin the scenic ascent into the Western Ghats. As the road climbs into cooler air, pause for photos and tea beside roadside waterfalls before reaching Munnar's rolling estates.",
        places: [
          "Cheeyappara Waterfalls (scenic roadside stop)",
          "Valara Waterfalls viewpoint",
          "Munnar tea-valley viewpoints",
        ],
        activities: [
          "Scenic ghat road drive with waterfall photo stops",
          "Leisure evening walk around your hill resort",
        ],
        travelNotes:
          "Arriving in Kochi before noon allows you to reach Munnar before dusk and enjoy the ghat views in daylight.",
        overnight: "Munnar",
      },
      {
        dayNumber: "02",
        anchorId: "day-2",
        tocLabel: "Day 2 – Munnar Sightseeing",
        title: "Munnar Tea Gardens, Eravikulam & Mattupetty",
        destination: "Munnar",
        image: "1784300240544-8gmtty.jpg",
        imageAlt: "Panoramic tea gardens and misty hills in Munnar, Kerala",
        routeFrom: "Munnar",
        routeTo: "Munnar Local Sightseeing",
        distance: "Approx. 45–60 km (local loop)",
        drivingTime: "Full day at leisure",
        description:
          "Dedicate a full day to Munnar's signature landscapes. Start early at Eravikulam National Park—home to the endangered Nilgiri Tahr—before exploring tea heritage at the KDHP Tea Museum and cruising past lakes and eucalyptus valleys toward Mattupetty Dam and Echo Point.",
        places: [
          "Eravikulam National Park",
          "KDHP Tea Museum",
          "Mattupetty Dam",
          "Echo Point",
        ],
        activities: [
          "Guided walk through Munnar tea plantations",
          "Local cardamom, pepper, and fresh tea shopping in Munnar town",
        ],
        travelNotes:
          "Eravikulam National Park typically closes for a period during February–March for Nilgiri Tahr calving season; verify entry dates in advance.",
        overnight: "Munnar",
      },
      {
        dayNumber: "03",
        anchorId: "day-3",
        tocLabel: "Day 3 – Munnar to Thekkady",
        title: "Munnar to Thekkady – Spice Hills & Periyar",
        destination: "Thekkady",
        image: "1779870751482-4jml9h.jpg",
        imageAlt: "Lush forests and spice hills around Thekkady and Periyar in Kerala",
        routeFrom: "Munnar",
        routeTo: "Thekkady",
        distance: "Approx. 90 km",
        drivingTime: "Approx. 3 hours",
        description:
          "Leave Munnar after breakfast and wind through cardamom-scented hills toward Thekkady, gateway to Periyar Tiger Reserve. Spend the afternoon touring a working spice plantation, taking an optional boat cruise on Periyar Lake, and enjoying Kerala's living art forms in the evening.",
        places: [
          "Working Kerala Spice Plantation",
          "Periyar Lake (Periyar Tiger Reserve)",
          "Thekkady cultural performance venues",
        ],
        activities: [
          "Guided spice garden walk (cardamom, black pepper, cinnamon, vanilla)",
          "Optional Periyar Lake boat cruise",
          "Evening Kathakali dance or Kalaripayattu martial-arts show",
        ],
        travelNotes:
          "Official forest department boat slots on Periyar Lake fill quickly during weekends and peak winter months—reserve early.",
        overnight: "Thekkady",
      },
      {
        dayNumber: "04",
        anchorId: "day-4",
        tocLabel: "Day 4 – Thekkady to Alleppey",
        title: "Thekkady to Alleppey – Backwater Houseboat",
        destination: "Alleppey",
        image: "1779871346046-sztx2n.jpg",
        imageAlt: "Traditional Kerala houseboat cruising calm palm-fringed Alleppey backwaters",
        routeFrom: "Thekkady",
        routeTo: "Alleppey (Alappuzha)",
        distance: "Approx. 140 km",
        drivingTime: "Approx. 4 hours",
        description:
          "Descend from the forested highlands to the coastal plains of Alleppey. Board your houseboat around midday for a slow, restorative cruise past emerald paddy fields, coconut groves, and quiet village embankments along the backwaters.",
        places: [
          "Alleppey (Alappuzha) Backwater Canals",
          "Vembanad Lake waterways",
          "Kuttanad paddy fields & village embankments",
        ],
        activities: [
          "Overnight private houseboat cruise",
          "Sunset views over the backwaters",
          "Freshly prepared traditional Kerala lunch, evening tea, and dinner onboard",
        ],
        travelNotes:
          "Houseboats typically anchor by dusk as per local navigation rules, offering a peaceful night on the calm water.",
        overnight: "Alleppey Houseboat (or backwater resort)",
        meals: "Traditional lunch, evening tea & dinner onboard (when opting for overnight houseboat)",
      },
      {
        dayNumber: "05",
        anchorId: "day-5",
        tocLabel: "Day 5 – Alleppey to Kochi",
        title: "Alleppey to Kochi – Heritage & Departure",
        destination: "Kochi",
        image: "1780412261289-fa2ytl.jpg",
        imageAlt: "Fort Kochi heritage waterfront and cultural charm in Kerala",
        routeFrom: "Alleppey",
        routeTo: "Kochi (COK / Ernakulam)",
        distance: "Approx. 85 km",
        drivingTime: "Approx. 2–2.5 hours",
        description:
          "Wake up to calm water views and disembark after breakfast. Drive back toward Kochi. If your flight or train departs in the evening, spend 2–3 unhurried hours exploring Fort Kochi's historic waterfront, spice-era lanes, and cafes before heading to the airport.",
        places: [
          "Fort Kochi waterfront & Chinese Fishing Nets",
          "Jew Town & Mattancherry lanes (time permitting)",
        ],
        activities: [
          "Morning backwater breakfast & disembarkation",
          "Optional heritage walk and cafe stop in Fort Kochi",
          "Airport or railway station drop-off",
        ],
        travelNotes:
          "Buffer extra travel time for Kochi city traffic when heading to Cochin International Airport (COK), which sits about 35–40 km from Fort Kochi.",
        overnight: "Departure",
      },
    ],
    routeMap: {
      title: "5-Day Kerala Route Map",
      subtitle: "Kochi → Munnar → Thekkady → Alleppey → Kochi (approx. 445 km loop)",
      googleMapsUrl: "https://www.google.com/maps/dir/Kochi,+Kerala/Munnar,+Kerala/Thekkady,+Kerala/Alappuzha,+Kerala/Kochi,+Kerala",
      stops: [
        {
          id: "kochi-start",
          name: "Kochi",
          role: "Day 1 Start & Day 5 End",
          x: 24,
          y: 26,
          nextDistance: "~130 km",
          nextDuration: "~4 hrs",
          highlight: "Cochin International Airport (COK), Ernakulam stations & Fort Kochi heritage.",
        },
        {
          id: "munnar",
          name: "Munnar",
          role: "Nights 1 & 2",
          x: 74,
          y: 24,
          nextDistance: "~90 km",
          nextDuration: "~3 hrs",
          highlight: "Rolling tea gardens, Cheeyappara Waterfalls, Eravikulam National Park & Mattupetty Dam.",
        },
        {
          id: "thekkady",
          name: "Thekkady",
          role: "Night 3",
          x: 78,
          y: 68,
          nextDistance: "~140 km",
          nextDuration: "~4 hrs",
          highlight: "Periyar Lake wildlife boat cruise, cardamom spice plantations & Kathakali shows.",
        },
        {
          id: "alleppey",
          name: "Alleppey",
          role: "Night 4",
          x: 28,
          y: 74,
          nextDistance: "~85 km",
          nextDuration: "~2–2.5 hrs",
          highlight: "Overnight private houseboat cruise across Vembanad canals and Kuttanad paddy fields.",
        },
      ],
    },
    budget: {
      intro:
        "Actual trip costs vary based on travel season, hotel category (3-star vs 4-star/boutique), vehicle type, and whether flights or trains are included. Below is a transparent component-by-component planning guide for this 5-day land circuit.",
      assumptions: [
        "Assumes 2 adults travelling together on a twin-sharing basis (costs per person decrease for families or groups of 4–6 sharing a vehicle).",
        "Land-only planning overview—domestic flights or trains to Kochi are separate and fluctuate by departure city and booking window.",
        "Peak season (December–January and long weekends) carries higher hotel and houseboat tariffs than shoulder months.",
      ],
      categories: [
        {
          category: "Accommodation (3 Nights: 2N Munnar + 1N Thekkady)",
          notes: "3-star valley-view hotels vs 4-star boutique resorts with breakfast included.",
          indicativeRange: "Varies by season & star rating — quoted live",
        },
        {
          category: "Private Transportation (5 Days)",
          notes: "Single AC Sedan (2–3 pax) or Innova/Tempo Traveller (4+ pax) with driver allowance, tolls & parking for the full ~445 km loop.",
          indicativeRange: "Shared across group; single-loop cab is most economical",
        },
        {
          category: "Alleppey Houseboat (1 Night)",
          notes: "Deluxe vs Premium private 1-bedroom AC houseboat including traditional lunch, evening tea, dinner & breakfast.",
          indicativeRange: "Depends on boat category & AC hours",
        },
        {
          category: "Food & Local Dining",
          notes: "Breakfasts are typically included at hotels and all meals on the houseboat; budget for lunches, dinners in Munnar/Thekkady, and cafe stops.",
          indicativeRange: "Flexible based on local eateries vs resort dining",
        },
        {
          category: "Sightseeing & Activities",
          notes: "Entry tickets for Eravikulam National Park, Tea Museum, spice plantation walk, Periyar Lake boat cruise, and Kathakali/Kalaripayattu shows.",
          indicativeRange: "Payable directly or pre-arranged on request",
        },
        {
          category: "Other Expenses",
          notes: "Personal shopping (tea, spices, souvenirs), optional Ayurvedic spa sessions, tips, and travel insurance.",
          indicativeRange: "Discretionary",
        },
      ],
      note:
        "Want an exact, all-inclusive land quote for your travel dates and preferred hotel category? Check our live Kerala packages below or request a custom itinerary quote with zero obligation.",
    },
    bestTime: {
      intro:
        "Kerala can be visited throughout the year, though each season creates a different travel experience across the hills and backwaters. Weather patterns can vary from year to year.",
      seasons: [
        {
          season: "Winter",
          months: "October – February",
          label: "Most Popular",
          summary:
            "Generally cooler hill-station mornings in Munnar and pleasant coastal breezes in Alleppey and Kochi, making it the busiest season for sightseeing, houseboats, and honeymoons.",
          considerations:
            "Book hotels, houseboats, and Periyar boat slots well ahead for December and New Year dates.",
        },
        {
          season: "Summer",
          months: "March – May",
          label: "Hill Escape",
          summary:
            "Coastal plains become warmer and more humid, while higher elevations like Munnar remain noticeably cooler—ideal for escaping city heat with lighter weekday crowds.",
          considerations:
            "Opt for full-time AC houseboats in Alleppey and plan outdoor sightseeing in the mornings.",
        },
        {
          season: "Monsoon",
          months: "June – September",
          label: "Lush & Ayurveda",
          summary:
            "Rain showers turn waterfalls, tea estates, and spice forests vivid green. This is also the traditional period for Ayurvedic wellness retreats and quieter stays.",
          considerations:
            "Carry rain gear and allow buffer time on hill roads; heavy rainfall can occasionally affect outdoor treks or visibility.",
        },
      ],
    },
    travelTips: [
      {
        title: "What to Pack",
        text: "Pack breathable cottons for Kochi and Alleppey, a light jacket or sweater for cool Munnar evenings, comfortable walking shoes, sunglasses, sunscreen, and a compact umbrella.",
      },
      {
        title: "Transportation Considerations",
        text: "Hire one private AC cab with an experienced local driver from Kochi for the full 5-day loop. It avoids repeated transfers and handles winding ghat roads safely.",
      },
      {
        title: "Houseboat Booking Tips",
        text: "Confirm whether your houseboat is private (not shared), check AC operating hours (Deluxe often runs AC overnight; Premium runs full-time), and share vegetarian/dietary preferences before boarding.",
      },
      {
        title: "Local Food Recommendations",
        text: "Try Appam with vegetable or chicken stew, Puttu and Kadala curry, freshly brewed Munnar tea, banana chips, and a traditional Kerala Sadya or fresh backwater karimeen.",
      },
      {
        title: "Travelling with Children",
        text: "Keep snacks and motion-sickness remedies handy for the Kochi–Munnar and Munnar–Thekkady ghat drives. Kids usually love the Periyar boat ride, spice gardens, and houseboat cruise.",
      },
      {
        title: "Road Journey Considerations",
        text: "Hill distances in Kerala take longer than highway kilometres—plan for 30–35 km/hr average speeds in the Western Ghats and avoid late-night mountain driving.",
      },
      {
        title: "Booking Popular Attractions",
        text: "Reserve Eravikulam National Park entry and official Periyar Lake boat tickets online in advance during weekends and October–January peak travel dates.",
      },
      {
        title: "Smart Planning Advice",
        text: "If you have 1–2 extra days, consider adding Athirappilly Waterfalls on Day 1 or extending to Kovalam/Varkala beaches and flying out of Thiruvananthapuram (TRV).",
      },
    ],
    sections: [],
    relatedDestinations: [
      { label: "Kerala Tour Packages", to: "/destinations/kerala", description: "Browse customisable Kerala holiday packages with real pricing." },
      { label: "Munnar Tour Packages", to: "/tours?q=Munnar", description: "Explore Munnar hill-station itineraries & tea-estate stays." },
      { label: "Alleppey Tour Packages", to: "/tours?q=Alleppey", description: "Discover private houseboat and backwater holiday deals." },
      { label: "Domestic Tour Packages", to: "/domestic-destinations", description: "Explore all India holiday destinations by CITraveller." },
    ],
    relatedGuides: [
      { label: "Kerala Trip Cost from Pune & Mumbai", to: "/guides/kerala-trip-cost-from-pune-mumbai", description: "Detailed flight, hotel, cab and houseboat budget guide." },
      { label: "Manali & Kasol Trip Guide", to: "/guides/manali-kasol-trip-cost-and-itinerary-guide", description: "5-day Himachal mountain itinerary & planning guide." },
      { label: "Best Time to Visit Bali from India", to: "/guides/best-time-to-visit-bali-from-india", description: "Month-by-month weather and travel planning guide." },
    ],
    faqs: [
      {
        question: "What is the best five-day Kerala itinerary?",
        answer:
          "The most balanced 5-day Kerala itinerary starts and ends in Kochi: spend 2 nights in Munnar (tea gardens & Eravikulam), 1 night in Thekkady (Periyar Lake & spice plantations), and 1 night on an Alleppey backwater houseboat before returning to Kochi.",
      },
      {
        question: "Is five days enough for Munnar, Thekkady and Alleppey?",
        answer:
          "Yes. Five days / four nights covers Munnar, Thekkady, and Alleppey comfortably without rushing. If you also wish to include Kovalam, Varkala, or Wayanad, plan for 6 to 8 days.",
      },
      {
        question: "What is the distance between Munnar and Thekkady?",
        answer:
          "Munnar to Thekkady is approximately 90 km by road and typically takes around 3 hours along scenic hill roads lined with cardamom and spice estates.",
      },
      {
        question: "What is the estimated cost of a five-day Kerala trip?",
        answer:
          "Cost depends on travel season, hotel category (3-star vs 4-star/boutique), group size, and houseboat tier. You can browse live starting prices on CITraveller's Kerala Tour Packages page or request a tailored quote for your exact dates.",
      },
      {
        question: "Is a houseboat stay included in Kerala packages?",
        answer:
          "Most 5-day Kerala itineraries include 1 night on a private Alleppey houseboat with traditional onboard meals. If you prefer staying on land, a backwater resort with a daytime shikara cruise can be substituted easily.",
      },
      {
        question: "What is the best month to visit Kerala?",
        answer:
          "October through February is the most popular window for pleasant weather across both hill stations and backwaters. March–May works well for cooler Munnar stays, while June–September is favoured for lush monsoon scenery and Ayurveda.",
      },
      {
        question: "Can this itinerary be customised?",
        answer:
          "Yes. CITraveller customises every Kerala itinerary—you can upgrade resorts, add Athirappilly Waterfalls or Varkala/Kovalam beaches, choose your departure city, or adjust sightseeing pace.",
      },
      {
        question: "Can families follow this itinerary comfortably?",
        answer:
          "Yes. With a private AC vehicle, manageable 2.5-to-4-hour drives, gentle sightseeing, spice walks, wildlife boat rides, and a calm houseboat stay, this 5-day route is very popular with families and senior travellers.",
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
        answer: "Land package pricing depends on your travel dates, whether you choose a private pool villa in Ubud or a 4-star beach resort, and optional excursions. Request a custom quote for live rates.",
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
          "Customized Manali + Kasol package costs depend on group size, hotel category (homestay, 3-star, or boutique mountain resort), transport choice (Volvo + local cab vs. private SUV from Chandigarh/Delhi), and peak snow vs. summer dates. Share your preferred dates below for an exact all-inclusive quote.",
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
