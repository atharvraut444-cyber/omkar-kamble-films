export const pages = [
  [
    "/",
    "Home",
    "Wedding Photography & Cinematography in Pune",
    "Explore Omkar Kamble Films, a Pune team photographing weddings and making cinematic films across Maharashtra.",
  ],
  [
    "/weddings",
    "Weddings",
    "Wedding Stories",
    "Discover candid moments, wedding rituals and intimate bridal portraits from the wedding photography portfolio of Omkar Films.",
  ],
  [
    "/pre-weddings",
    "Pre-weddings",
    "Pre-Wedding Stories",
    "See pre-wedding portraits, watch short films and compare photography and film collections.",
  ],
  [
    "/films",
    "Films",
    "Cinematic Films",
    "Watch wedding and pre-wedding short films by Omkar Kamble Films.",
  ],
  [
    "/about",
    "About",
    "About the Studio",
    "Meet Omkar Kamble and the photographers and filmmakers behind the Pune studio established in 2019.",
  ],
  [
    "/services",
    "Services",
    "Our Services",
    "Explore candid photography, drone cinematography, wedding albums and celebration coverage in Maharashtra.",
  ],
  [
    "/packages",
    "Collections",
    "Wedding Collections",
    "Compare two wedding and three pre-wedding collections with pricing, crew and deliverables.",
  ],
  [
    "/contact",
    "Enquire",
    "Enquire",
    "Tell Omkar Films about your wedding date, celebration and location to check availability on WhatsApp.",
  ],
];
export const missing = [
  "/404",
  "404",
  "Page not found",
  "Return to Omkar Kamble Films.",
];
export const services = [
  [
    "Wedding Photography",
    "Candid photography",
    "Traditional photography",
    "Engagement photography",
  ],
  [
    "Wedding Cinematography",
    "Cinematic wedding films",
    "Traditional videography",
    "Drone cinematography",
    "Instagram reels",
  ],
  ["Pre-Wedding Stories", "Pre-wedding photography", "Pre-wedding films"],
  ["Destination Weddings", "Destination weddings"],
  [
    "Wedding Celebrations",
    "Haldi and Mehendi coverage",
    "Sangeet and reception coverage",
  ],
  ["Premium Wedding Albums", "Premium wedding albums"],
];
export const packages = [
  [
    "Wedding Collection",
    "₹1,40,000",
    "Two days",
    "1 photographer, 1 candid photographer, 1 cinematographer, 1 assistant",
    "Drone coverage",
    "150 edited photographs",
    "50 couple portraits",
    "1–2 minute teaser",
    "5-minute highlight film",
    "5 reels",
  ],
  [
    "Luxury Wedding Collection",
    "₹1,20,000",
    "Starting price per day",
    "1 traditional photographer, 2 candid photographers, 2 cinematographers, 1 videographer",
    "Conditional drone coverage",
    "Edited candid photographs",
    "4 reels",
    "Highlight film",
    "Full function video",
  ],
  [
    "Pre-wedding Basic",
    "₹24,999",
    "Pre-wedding",
    "50 colour-graded pictures for social media",
    "All raw data",
    "1–1:30 minute cinematic pre-wedding song",
    "1 cinematic reel",
    "Save-the-date reel",
  ],
  [
    "Pre-wedding Standard",
    "₹29,999",
    "Pre-wedding",
    "70 colour-graded pictures for social media",
    "All raw data",
    "1 minute cinematic teaser",
    "2 minute cinematic pre-wedding song",
    "2 cinematic reels",
    "Save the date",
  ],
  [
    "Pre-wedding Premium",
    "₹34,999",
    "Pre-wedding",
    "100 colour-graded pictures for social media",
    "All raw data",
    "1 minute cinematic teaser",
    "2–3 minute cinematic pre-wedding song",
    "3 cinematic reels",
    "Save the date",
  ],
];
export const email = "omkarkamble4698@gmail.com";
export const instagram = "https://www.instagram.com/omkar.films_/";
export function whatsapp(fields: Record<string, string> = {}) {
  return (
    "https://wa.me/917038235967?text=" +
    encodeURIComponent(
      [
        "Hello Omkar Films! I'd like to check availability.",
        ...Object.entries(fields)
          .filter(([, v]) => v.trim())
          .map(([k, v]) => k + ": " + v.trim()),
      ].join("\n"),
    )
  );
}
