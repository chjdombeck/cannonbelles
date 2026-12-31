// Single source of truth for CannonBelles business info.
// Update hours, phone, or address here and every page updates.

// Public address of the site (cannonbelles.com, connected Nov 2026):
// canonical URLs, the sitemap, robots.txt, link previews, and Google's business data all use it.
export const SITE_URL = "https://cannonbelles.com";
export const SITE_NAME = "CannonBelles";

// Google Analytics 4 measurement ID (loaded on the live site only).
export const GA_ID = "G-QYRCZH7BFK";

export const BUSINESS = {
  name: "CannonBelles Coffee & Ice Cream",
  address: {
    street: "402 Mill St W",
    city: "Cannon Falls",
    state: "MN",
    zip: "55009",
  },
  phone: { display: "(507) 757-1155", tel: "+15077571155" },
  // Map pin from the Google Business Profile
  geo: { lat: 44.508209, lng: -92.906028 },
  website: "cannonbelles.com",
  // Opening hours, matching the Google Business listing.
  // `pad` keeps the times visually aligned in the coffee/cheese "Hours" lists.
  hours: [
    { short: "Mon – Fri", long: "Mon – Fri", open: "6:00am", close: "5:00pm", pad: 1, schema: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"] },
    { short: "Sat", long: "Saturday", open: "7:00am", close: "5:00pm", pad: 1, schema: ["Saturday"] },
    { short: "Sun", long: "Sunday", open: "11:00am", close: "5:00pm", pad: 3, schema: ["Sunday"] },
  ],
  // Kitchen (food) hours from the Google Business Profile: opens with the shop, closes at 4pm every day.
  kitchenClose: "4:00pm",
};

const mapsQuery = `CannonBelles Coffee & Ice Cream, ${BUSINESS.address.street}, ${BUSINESS.address.city}, ${BUSINESS.address.state} ${BUSINESS.address.zip}`;
export const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;
export const MAPS_EMBED_URL =
  "https://www.google.com/maps/embed?origin=mfe&pb=!1m2!2m1!1sCannonBelles+Coffee+%26+Ice+Cream,+402+Mill+St+W,+Cannon+Falls,+MN+55009";

// Online ordering (coffee shop pickup) and the online cheese store.
// Use the clean SpotOn URL: links copied from Google Maps add a per-click `rwg_token` that shouldn't be hardcoded.
export const ORDER_ONLINE_URL =
  "https://order.spoton.com/so-cannonbelles-coffee-and-ice-cream-17995/cannon-falls-mn/65d798bb00e93bb265b6e15d";
export const SHOP_URL = "https://shop.cannonbelles.com"; // Shopify store (custom domain since Nov 2026)
export const SHOP_ALL_URL = `${SHOP_URL}/collections/all`;

// Holiday hours (Christmas / New Year's 2026, from the client). Shown in the top banner and above the
// regular hours on every page with hours, and given to Google as special hours. Hides itself after `until`
// (Central time). For next year: update the days and `until`.
export const HOLIDAY_HOURS = {
  until: "2027-01-04T00:00:00-06:00",
  bar: "Holiday hours: Dec 24 6–11am · Closed Dec 25 · Dec 31 6am–3pm · Closed Jan 1 · Sun Jan 3 11am–2pm",
  barShort: "Holiday hours: closed Dec 25 & Jan 1",
  days: [
    { date: "2026-12-24", label: "Christmas Eve", day: "Thu, Dec 24", hours: "6am – 11am", opens: "06:00", closes: "11:00" },
    { date: "2026-12-25", label: "Christmas Day", day: "Fri, Dec 25", hours: "Closed", closed: true },
    { date: "2026-12-31", label: "New Year's Eve", day: "Thu, Dec 31", hours: "6am – 3pm", opens: "06:00", closes: "15:00" },
    { date: "2027-01-01", label: "New Year's Day", day: "Fri, Jan 1", hours: "Closed", closed: true },
    { date: "2027-01-03", label: "Sunday", day: "Jan 3", hours: "11am – 2pm", opens: "11:00", closes: "14:00" },
  ],
};

// Holiday gift box promotion: top announcement strip, 🎁 header button, and phone-menu link.
// Turn on (`enabled: true`) for the holiday season. The home page Shop Online section shows year-round.
export const HOLIDAY = {
  enabled: false,
  button: "Shop Gift Boxes",
  bar: "Give the gift of Minnesota cheese",
  barShort: "Give the gift of MN cheese",
  barCta: "Shop gift boxes",
  href: "/#gifts",
};

// "6:00am" -> "6am" (used where the design shows compact times)
export const shortTime = (t) => t.replace(":00", "");

const NBSP = " ";
// "Mon – Fri: 6am – 5pm" (home page)
export const hoursCompact = (h) => `${h.short}: ${shortTime(h.open)} – ${shortTime(h.close)}`;
// "Mon – Fri:  6:00am – 5:00pm" (coffee & cheese pages; non-breaking spaces align the times)
export const hoursAligned = (h) => `${h.long}: ${NBSP.repeat(h.pad)}${h.open} – ${h.close}`;

const { street, city, state, zip } = BUSINESS.address;
export const ADDRESS_SHORT = `${street}, ${city}, ${state}`;
export const ADDRESS_FULL = `${street}, ${city}, ${state} ${zip}`;
export const TEL_HREF = `tel:${BUSINESS.phone.tel}`;

// Fundraising program contact (from the client's 2026 gift box fundraising packet).
export const FUNDRAISING = {
  contact: "Kathy Hupf",
  email: "kathy@cannonbelles.com",
  phone: { display: "(507) 581-1229", tel: "+15075811229" },
  logoEmail: "info@cannonbelles.com", // organizations send their logo here for the Coffee Box mug
  leadWeeks: 3, // order at least this many weeks before delivery
  paymentDays: 30,
};

// Sub-pages, in the order they appear in navigation.
export const PAGES = [
  { href: "/menu", label: "Menu" },
  { href: "/coffee", label: "Coffee & Ice Cream" },
  { href: "/cheese", label: "Artisanal Cheese" },
  { href: "/curds", label: "Fresh Curds" },
  { href: "/story", label: "Our Story" },
  { href: "/fundraising", label: "Fundraising" },
];

// Official social accounts (shown in the header, phone menu, and footers).
export const SOCIAL = [
  { name: "Facebook", href: "https://www.facebook.com/CannonBelles/", icon: "facebook" },
  { name: "Instagram", href: "https://www.instagram.com/cannonbelles/", icon: "instagram" },
  { name: "TikTok", href: "https://www.tiktok.com/@cannonbelleslife", icon: "tiktok" },
];

export const COPYRIGHT_YEAR = 2026;
