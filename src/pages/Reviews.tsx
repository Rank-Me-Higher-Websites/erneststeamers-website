import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StickyMobileBar from "@/components/StickyMobileBar";
import CallButton from "@/components/CallButton";
import { bodyText, buttonOrange, buttonOutline, focusRing, sectionTitle } from "@/components/home/ui";
import {
  BUSINESS_RATING,
  GOOGLE_BUSINESS_URL,
  GOOGLE_REVIEWS_URL,
  PHONE_DISPLAY,
  PRIMARY_LOCATION,
} from "@/data/locations";

const linkClass = `font-semibold text-primary underline decoration-[hsl(216,60%,22%)] underline-offset-4 ${focusRing}`;

export default function Reviews() {
  return (
    <div className="min-h-screen bg-background pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0">
      <Navbar />
      <main>
        <section className="bg-white px-4 pb-12 pt-8 lg:pb-16 lg:pt-14">
          <div className="mx-auto max-w-6xl">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2 text-base text-[hsl(216,30%,26%)]">
                <li>
                  <Link to="/" className={linkClass}>Home</Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="font-semibold text-primary">Reviews</li>
              </ol>
            </nav>
            <h1 className="mt-4 max-w-4xl font-heading text-[1.75rem] font-bold leading-[1.15] text-primary sm:text-4xl lg:text-5xl">
              Ernest Steamers Reviews
            </h1>
            <p className={`${bodyText} mt-4 max-w-2xl lg:text-lg`}>
              Ernest Steamers is rated {BUSINESS_RATING.ratingValue} on Google from{" "}
              {BUSINESS_RATING.reviewCount} Google reviews. Read what customers say on our
              Google Business Profile, or leave a review after your cleaning.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <a
                href={GOOGLE_REVIEWS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${buttonOrange} w-full sm:w-auto`}
              >
                Read reviews on Google
              </a>
              <a
                href={GOOGLE_BUSINESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${buttonOutline} w-full sm:w-auto`}
              >
                Find us on Google
              </a>
            </div>
          </div>
        </section>

        <section className="bg-white px-4 py-12 lg:py-16" aria-labelledby="reviews-about-heading">
          <div className="mx-auto max-w-6xl">
            <h2 id="reviews-about-heading" className={sectionTitle}>
              Carpet cleaning in Chicago and the suburbs
            </h2>
            <div className={`${bodyText} mt-4 max-w-3xl space-y-4`}>
              <p>
                Our crew works from {PRIMARY_LOCATION.street}, {PRIMARY_LOCATION.city},{" "}
                {PRIMARY_LOCATION.region} {PRIMARY_LOCATION.postalCode}, cleaning carpet,
                area rugs, upholstery, tile and grout, and commercial carpet in Chicago and
                the suburbs. Carpet cleaning starts at $99, and we are open Monday–Sunday,
                7:00 AM–7:00 PM.
              </p>
              <p>
                Had a cleaning with us? A Google review helps neighbors in Franklin Park and
                the surrounding suburbs find a local crew. Call {PHONE_DISPLAY} or request a
                quote online to book your visit.
              </p>
            </div>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/contact/" className={`${buttonOrange} w-full sm:w-auto`}>
                Request a quote
              </Link>
              <CallButton className={`${buttonOutline} w-full sm:w-auto`} />
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <StickyMobileBar callOnly />
    </div>
  );
}
