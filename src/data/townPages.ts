import {
  BUSINESS_HOURS,
  BUSINESS_RATING,
  PHONE_DISPLAY,
  PRIMARY_LOCATION,
  formatAddress,
} from "@/data/locations";
import { serviceRegions, townDisplayName, townSlug, type ServiceRegion } from "@/data/serviceAreas";

/**
 * One page per published service-area town (Franklin Park keeps its office
 * page at /locations/franklin-park/). Towns come only from serviceRegions —
 * do not add towns here. No town address is claimed: the only office is
 * Franklin Park, and every page says so. Phone, rating and hours come from
 * the verified Google Business Profile via locations.ts.
 */

export type TownPage = {
  /** Published chip label, e.g. "Arlington Hts". */
  town: string;
  /** Full name for headings and titles, e.g. "Arlington Heights". */
  displayName: string;
  slug: string;
  path: string;
  region: ServiceRegion;
  title: string;
  description: string;
  h1: string;
  intro: string;
  focus: string;
  nearby: readonly { label: string; href: string }[];
  faqs: readonly { q: string; a: string }[];
};

const FOCUSES = [
  "Entry carpet and stair runners take the winter salt and road grit first, so name those areas when you request a quote.",
  "Living-room carpet, hallway runners and the sofa usually go on the same visit — list the rooms and pieces together.",
  "Tile and grout in entries, kitchens and mudrooms can be quoted alongside the carpet for the same trip.",
  "Area rugs cleaned in place, in the room where they sit, can be added to a carpet visit by size and condition.",
  "Pet spots and odors are worth pointing out room by room so the work matches what you see.",
  "Offices, lobbies and other business carpet can be quoted by space and condition, separate from a home visit.",
] as const;

const INTROS = [
  (town: string) =>
    `Ernest Steamers steam cleans carpet, area rugs and upholstery in ${town}, IL, working from our Franklin Park office. Tell us the rooms, stairs or pieces you want cleaned and we confirm the quote before the visit is scheduled.`,
  (town: string) =>
    `For homes and businesses in ${town}, IL, our Franklin Park crew offers hot-water extraction for wall-to-wall carpet, plus rug, upholstery and tile and grout cleaning. Carpet cleaning starts at $99.`,
  (town: string) =>
    `${town}, IL is on the Ernest Steamers town list. We clean carpet in place — living rooms, bedrooms, hallways and stairs — and quote each job from the rooms, size and condition you describe.`,
  (town: string) =>
    `Book carpet steam cleaning in ${town}, IL with Ernest Steamers. The same crew also cleans sofas and chairs, area rugs, tile and grout, and commercial carpet, all scheduled from Franklin Park.`,
] as const;

function buildTownPages(): TownPage[] {
  const pages: TownPage[] = [];
  let index = 0;
  for (const region of serviceRegions) {
    for (const town of region.towns) {
      if (town === "Franklin Park") continue;
      const displayName = townDisplayName(town);
      const slug = townSlug(town);
      const nearby = region.towns
        .filter((other) => other !== town)
        .slice(0, 6)
        .map((other) => ({
          label: townDisplayName(other),
          href:
            other === "Franklin Park"
              ? "/locations/franklin-park/"
              : `/service-areas/${townSlug(other)}/`,
        }));
      pages.push({
        town,
        displayName,
        slug,
        path: `/service-areas/${slug}/`,
        region,
        title: `Carpet Cleaning in ${displayName}, IL | Ernest Steamers`,
        description: `Carpet, rug and upholstery steam cleaning in ${displayName}, IL from our Franklin Park crew. Rated ${BUSINESS_RATING.ratingValue} from ${BUSINESS_RATING.reviewCount} Google reviews. Call ${PHONE_DISPLAY}.`,
        h1: `Carpet Cleaning in ${displayName}, IL`,
        intro: INTROS[index % INTROS.length](displayName),
        focus: FOCUSES[index % FOCUSES.length],
        nearby,
        faqs: [
          {
            q: `How much does carpet cleaning cost in ${displayName}?`,
            a: `Carpet cleaning starts at $99. The quote for your ${displayName} job depends on the rooms, size and condition, and we confirm it before scheduling. Call ${PHONE_DISPLAY}.`,
          },
          {
            q: `What are your hours for ${displayName} appointments?`,
            a: `We are open ${BUSINESS_HOURS[0].label}, ${BUSINESS_HOURS[0].hours}. Call ${PHONE_DISPLAY} to ask about the earliest available time in ${displayName}.`,
          },
          {
            q: `Do you have an office in ${displayName}?`,
            a: `No. ${displayName} is a town we serve; the only Ernest Steamers office is at ${formatAddress(PRIMARY_LOCATION)}. We check your service address against our published town list before scheduling.`,
          },
        ],
      });
      index += 1;
    }
  }
  return pages;
}

export const townPages: readonly TownPage[] = buildTownPages();

export function getTownPageBySlug(slug: string): TownPage | undefined {
  return townPages.find((page) => page.slug === slug);
}

export function getTownPageByPath(path: string): TownPage | undefined {
  const key = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  return townPages.find((page) => page.path.slice(0, -1) === key);
}
