import { Link, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StickyMobileBar from "@/components/StickyMobileBar";
import CallButton from "@/components/CallButton";
import QuoteForm from "@/components/QuoteForm";
import FaqAccordion from "@/components/FaqAccordion";
import { bodyText, buttonOrange, buttonOutline, focusRing, sectionTitle } from "@/components/home/ui";
import {
  BUSINESS_HOURS,
  BUSINESS_RATING,
  GOOGLE_BUSINESS_URL,
  PHONE_DISPLAY,
  PRIMARY_LOCATION,
  formatAddress,
} from "@/data/locations";
import { getTownPageBySlug } from "@/data/townPages";
import NotFound from "./NotFound";

const linkClass = `font-semibold text-primary underline decoration-[hsl(216,60%,22%)] underline-offset-4 ${focusRing}`;

const serviceLinks = [
  { label: "carpet cleaning", href: "/services/carpet-cleaning/" },
  { label: "upholstery cleaning", href: "/services/upholstery-cleaning/" },
  { label: "area rug cleaning", href: "/services/area-rug-cleaning/" },
  { label: "tile and grout cleaning", href: "/services/tile-grout-cleaning/" },
  { label: "commercial carpet cleaning", href: "/services/commercial-carpet-cleaning/" },
  { label: "pet stain & odor removal", href: "/services/pet-stain-odor-removal/" },
] as const;

export default function TownPage() {
  const { slug } = useParams();
  const page = slug ? getTownPageBySlug(slug) : undefined;
  if (!page) return <NotFound />;

  return (
    <div className="min-h-screen bg-background pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0">
      <Navbar />
      <main>
        <section className="bg-white px-4 pb-8 pt-8 lg:pb-12 lg:pt-14">
          <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-2">
            <div>
              <nav aria-label="Breadcrumb">
                <ol className="flex flex-wrap items-center gap-2 text-base text-[hsl(216,30%,26%)]">
                  <li>
                    <Link to="/" className={linkClass}>
                      Home
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li>
                    <Link to="/service-areas/" className={linkClass}>
                      Service Areas
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li aria-current="page" className="font-semibold text-primary">
                    {page.displayName}
                  </li>
                </ol>
              </nav>
              <h1 className="mt-4 max-w-4xl font-heading text-[1.75rem] font-bold leading-[1.15] text-primary sm:text-4xl lg:text-5xl">
                {page.h1}
              </h1>
              <p className={`${bodyText} mt-4 max-w-xl lg:text-lg`}>{page.intro}</p>
              <p className={`${bodyText} mt-3 max-w-xl`}>
                Rated {BUSINESS_RATING.ratingValue} stars from {BUSINESS_RATING.reviewCount} Google
                reviews. Open {BUSINESS_HOURS[0].label}, {BUSINESS_HOURS[0].hours}. Call{" "}
                {PHONE_DISPLAY}.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a href="#town-quote" className={`${buttonOrange} w-full sm:w-auto`}>
                  Get A Free Quote
                </a>
                <CallButton className={`${buttonOutline} w-full sm:w-auto`} />
              </div>
            </div>
            <figure>
              <img
                src={`/images/areas/${page.region.image}.jpg`}
                alt={page.region.alt}
                width={768}
                height={492}
                loading="lazy"
                decoding="async"
                className="aspect-[768/492] w-full rounded-2xl object-cover"
              />
              <figcaption className={`${bodyText} mt-3`}>
                {page.region.region} — the group {page.displayName} is listed in.
              </figcaption>
            </figure>
          </div>
        </section>

        <section className="bg-[hsl(210,40%,98%)] px-4 py-16 lg:py-24" aria-labelledby="town-services-heading">
          <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-2">
            <div>
              <h2 id="town-services-heading" className={sectionTitle}>
                Cleaning services in {page.displayName}
              </h2>
              <p className={`${bodyText} mt-4`}>{page.focus}</p>
              <p className={`${bodyText} mt-4`}>{page.region.access}</p>
              <ul className="mt-6 space-y-2">
                {serviceLinks.map((service) => (
                  <li key={service.href}>
                    <Link to={service.href} className={linkClass}>
                      {service.label} in {page.displayName}
                    </Link>
                  </li>
                ))}
              </ul>
              <p className={`${bodyText} mt-6`}>
                {page.displayName} is a town we serve, not an office. The only Ernest Steamers
                office is at {formatAddress(PRIMARY_LOCATION)}. We check your service address
                against the{" "}
                <Link to="/service-areas/" className={linkClass}>
                  published town list
                </Link>{" "}
                before scheduling. See our{" "}
                <Link to="/reviews/" className={linkClass}>
                  Google reviews
                </Link>{" "}
                or{" "}
                <a href={GOOGLE_BUSINESS_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                  find us on Google
                </a>
                .
              </p>
              <h2 className={`${sectionTitle} mt-10`}>Nearby towns we serve</h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {page.nearby.map((town) => (
                  <li key={town.href}>
                    <Link
                      to={town.href}
                      className={`inline-flex min-h-12 items-center rounded-full border border-border bg-white px-4 text-base font-semibold text-primary ${focusRing}`}
                    >
                      Carpet cleaning in {town.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
              <QuoteForm
                id="town-quote"
                heading={`Get a carpet cleaning quote in ${page.displayName}`}
                defaultService="Carpet Cleaning"
                addressPrefill={`${page.displayName}, IL`}
                compact
              />
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-16 lg:py-24" aria-labelledby="town-faq-heading">
          <div className="mx-auto max-w-4xl">
            <h2 id="town-faq-heading" className={sectionTitle}>
              {page.displayName} carpet cleaning questions
            </h2>
            <div className="mt-6">
              <FaqAccordion items={[...page.faqs]} />
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <StickyMobileBar scrollTo="town-quote" />
    </div>
  );
}
