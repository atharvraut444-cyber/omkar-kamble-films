export const pages = [
  [
    "/",
    "Home",
    "Wedding Photography & Cinematography in Pune",
    "Explore Omkar Films, a Pune team photographing weddings and making cinematic films across Maharashtra.",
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
    "See pre-wedding portraits, watch short films and compare photography and film packages.",
  ],
  [
    "/films",
    "Films",
    "Cinematic Films",
    "Watch wedding and pre-wedding short films by Omkar Films.",
  ],
  [
    "/about",
    "About Us",
    "About the Studio",
    "Meet Omkar Kamble and the photographers and filmmakers behind the Pune studio established in 2019.",
  ],
  [
    "/services",
    "Services",
    "Services & Packages",
    "Explore all 13 Omkar Films services and compare pre-wedding, engagement and wedding packages, including prices, crew, films and photographs.",
  ],
  [
    "/contact",
    "Let’s talk",
    "Let’s talk",
    "Tell Omkar Films about your wedding date, celebration and location to check availability on WhatsApp.",
  ],
];
export const navigationPages = [
  ...pages.slice(0, 4),
  pages[5],
  pages[4],
  pages[6],
];
export const missing = [
  "/404",
  "404",
  "Page not found",
  "Return to Omkar Films.",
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
export const oneSide = {
  summary: ["One-side Wedding Coverage", "₹1,20,000", "Two days · One side"],
  highlights: [
    "Haldi, Mehendi, Sangeet, wedding, Varmala and reception",
    "4-person photography and video team",
    "200 edited photographs and a 30-page premium album",
    "Wedding teaser, highlight film, full-length video and 3 reels",
  ],
};
export const engagement = {
  name: "Engagement Collection",
  price: "₹35,000",
  team: [
    "1 Candid Photographer",
    "1 Cinematographer",
    "1 Traditional Photographer",
  ],
  deliverables: [
    "100 selected candid photographs",
    "All raw traditional photographs",
    "2–3 minute cinematic engagement film",
    "2 cinematic reels",
  ],
  gift: "13-page premium engagement album",
};
export const packages = [
  oneSide.summary,
  [
    "Luxurious Wedding Package",
    "₹1,40,000",
    "Two days",
    "1 photographer, 2 candid photographers, 2 cinematographers, 1 assistant",
    "Drone coverage",
    "Same-day edit",
    "Instant photos",
    "Full function video",
    "1–2 minute teaser",
    "5-minute highlight film",
    "5 reels",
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
