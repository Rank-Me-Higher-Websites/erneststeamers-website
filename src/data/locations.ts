/**
 * Business locations.
 *
 * The primary NAP is Franklin Park: 10549 Crown Rd #4, Franklin Park, IL 60131.
 * Bartlett is a town served, not an office. Do not add 1018 Hummingbird Way
 * or a /locations/bartlett/ page.
 *
 * The Franklin Park page is the primary office page. It is one LocalBusiness,
 * not a department or branch. Secondary offices, if any, are added to
 * SECONDARY_OFFICES: the footer, location routes, prerender paths, and
 * LocalBusiness nodes read it. Also add each office path to public/sitemap.xml
 * (the build checks).
 */

/**
 * GBP Telnyx call-tracking number (the phone on the verified Google
 * Business Profile; routes to Ernest's real number). Display text, tel:
 * links, and LocalBusiness telephone are all derived from this number.
 * GBP is the source of truth for phone, hours, rating and links.
 */
const TRACKING_NATIONAL = "6308309867";
const trackingArea = TRACKING_NATIONAL.slice(0, 3);
const trackingPrefix = TRACKING_NATIONAL.slice(3, 6);
const trackingLine = TRACKING_NATIONAL.slice(6);

export const PHONE_DISPLAY = `(${trackingArea}) ${trackingPrefix}-${trackingLine}`;
export const PHONE_SCHEMA = `+1-${trackingArea}-${trackingPrefix}-${trackingLine}`;

/**
 * Direct line. The footer lists it labeled as the direct line only.
 * It is not a click-to-call target and not the schema telephone.
 */
export const PHONE_ALT_DISPLAY = "630-403-0180";
export const EMAIL = "info@erneststeamers.com";

/**
 * Business hours. Visible copy and every LocalBusiness
 * openingHoursSpecification read this list.
 */
export const BUSINESS_HOURS = [
  {
    label: "Monday–Sunday",
    hours: "7:00 AM–7:00 PM",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "07:00",
    closes: "19:00",
  },
] as const;

/** Verified Google Business Profile (source of truth, checked 2026-12-11). */
export const GOOGLE_BUSINESS_URL = "https://g.page/r/CUT36SToZsg0EBM";
export const GOOGLE_REVIEWS_URL = "https://g.page/r/CUT36SToZsg0EBM/review";
export const GOOGLE_MAPS_URL = "https://www.google.com/maps?cid=3803403032552142660";
export const BUSINESS_GEO = { latitude: 41.9318946, longitude: -87.8893348 } as const;
export const BUSINESS_RATING = { ratingValue: "5.0", reviewCount: "3" } as const;

export const PRIMARY_LOCATION = {
  id: "franklin-park",
  name: "Ernest Steamers",
  street: "10549 Crown Rd #4",
  city: "Franklin Park",
  region: "IL",
  postalCode: "60131",
  country: "US",
  phoneDisplay: PHONE_DISPLAY,
  phoneSchema: PHONE_SCHEMA,
  email: EMAIL,
} as const;

export const NAP = {
  name: PRIMARY_LOCATION.name,
  phoneDisplay: PRIMARY_LOCATION.phoneDisplay,
  phoneSchema: PRIMARY_LOCATION.phoneSchema,
  street: PRIMARY_LOCATION.street,
  city: PRIMARY_LOCATION.city,
  region: PRIMARY_LOCATION.region,
  postalCode: PRIMARY_LOCATION.postalCode,
  email: PRIMARY_LOCATION.email,
} as const;

/**
 * Sister company. Referenced from the footer and from the main LocalBusiness.
 * It is a separate organization: do not copy its phone number or ratings.
 */
export const SISTER_COMPANY = {
  name: "Ernest Windows",
  url: "https://ernestwindows.com",
  id: "https://ernestwindows.com/#organization",
} as const;

/**
 * Public franchise destination linked from the Ernest Windows header.
 * The main menu item labeled "Franchise" on https://ernestwindows.com
 * opens this URL in a new tab. Link it only — do not copy fees or claims.
 */
export const WINDOWS_FRANCHISE_URL = "https://ernestwindowsfranchise.com/";

export type SecondaryOffice = {
  id: string;
  slug: string;
  /** Public path. Non-root routes include the trailing slash Pages redirects to. */
  path: string;
  /** Visible h1. Keep it a single text node so prerender can find it. */
  h1: string;
  name: string;
  street: string;
  city: string;
  region: string;
  postalCode: string;
  country: "US";
  phoneDisplay: string;
  phoneSchema: string;
  email: string;
  title: string;
  description: string;
  /**
   * SERP description. When set, it is the page meta description.
   */
  metaDescription?: string;
  /** Hero sentence for the location page. */
  intro: string;
  /** Body sentence describing the work at this office. */
  details: string;
  nearby: readonly string[];
};

/**
 * Primary office page. Same NAP as PRIMARY_LOCATION. Not a second LocalBusiness.
 */
export const FRANKLIN_PARK_PAGE = {
  slug: "franklin-park",
  path: "/locations/franklin-park/",
  h1: "Carpet and Upholstery Cleaning in Franklin Park, IL",
  ...PRIMARY_LOCATION,
  title: "Carpet Cleaning in Franklin Park, IL | Ernest Steamers",
  description: `Carpet, rug, and upholstery steam cleaning at the Ernest Steamers office, 10549 Crown Rd #4, Franklin Park, IL 60131. Serving Franklin Park and nearby suburbs. Call ${PHONE_DISPLAY}.`,
  metaDescription: `Carpet, rug and upholstery steam cleaning from our Franklin Park office, 10549 Crown Rd #4, serving Chicago and suburbs. Call ${PHONE_DISPLAY}.`,
  intro: "Carpet, rug, and upholstery steam cleaning for Franklin Park and nearby suburbs.",
  details:
    "The Franklin Park office provides carpet, rug, and upholstery steam cleaning for homes and businesses.",
  nearby: ["Chicago", "Des Plaines", "Elmhurst", "Niles"] as const,
};

/** Extra offices only. Bartlett is not an office. */
export const SECONDARY_OFFICES: readonly SecondaryOffice[] = [];

export function formatCityLine(location: { city: string; region: string; postalCode: string }) {
  return `${location.city}, ${location.region} ${location.postalCode}`;
}

export function formatAddress(location: {
  street: string;
  city: string;
  region: string;
  postalCode: string;
}) {
  return `${location.street}, ${formatCityLine(location)}`;
}

export function mapsEmbedSrc(location: {
  street: string;
  city: string;
  region: string;
  postalCode: string;
}) {
  const query = encodeURIComponent(`Ernest Steamers, ${formatAddress(location)}`);
  return `https://www.google.com/maps?q=${query}&output=embed&z=10`;
}

/** Google Maps search for the exact street address. Does not change the NAP. */
export function mapsDirectionsHref(location: {
  street: string;
  city: string;
  region: string;
  postalCode: string;
}) {
  void location;
  return GOOGLE_MAPS_URL;
}

export function phoneTelHref(phoneSchema: string = PHONE_SCHEMA) {
  return `tel:+${phoneSchema.replace(/\D/g, "")}`;
}

export function joinList(items: readonly string[]) {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

export function getOfficeBySlug(slug: string) {
  if (slug === FRANKLIN_PARK_PAGE.slug) return FRANKLIN_PARK_PAGE;
  return SECONDARY_OFFICES.find((office) => office.slug === slug);
}

function stripRouteSlash(path: string) {
  if (path.length > 1 && path.endsWith("/")) return path.slice(0, -1);
  return path;
}

export function getOfficeByPath(path: string) {
  const key = stripRouteSlash(path);
  if (stripRouteSlash(FRANKLIN_PARK_PAGE.path) === key) return FRANKLIN_PARK_PAGE;
  return SECONDARY_OFFICES.find((office) => stripRouteSlash(office.path) === key);
}
