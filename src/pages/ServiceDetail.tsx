import { Link, useParams } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StickyMobileBar from "@/components/StickyMobileBar";
import QuoteForm from "@/components/QuoteForm";
import CallButton from "@/components/CallButton";
import ResponsiveImage from "@/components/home/ResponsiveImage";
import { buttonOrange, buttonOutline, sectionTitle } from "@/components/home/ui";
import { serviceDetails } from "@/data/serviceDetails";
import { serviceBlocks } from "@/data/servicesPage";
import NotFound from "./NotFound";

export default function ServiceDetail() {
  const { slug } = useParams();
  const detail = serviceDetails.find(item => item.path === `/services/${slug}/`);
  const service = serviceBlocks.find(item => item.id === detail?.id);
  if (!detail || !service) return <NotFound />;

  return (
    <div className="pb-20 lg:pb-0">
      <Navbar />
      <main>
        <section className="field-mast px-5 py-10 lg:py-16">
          <div className="mast-grid mx-auto max-w-6xl">
            <div>
              <nav aria-label="Breadcrumb" className="text-sm text-primary">
                <Link to="/">Home</Link> / <Link to="/services/">Services</Link> / {service.nav}
              </nav>
              <h1 className="mt-4 font-bold text-primary">{detail.heading}</h1>
              <p className="mt-5 max-w-xl leading-relaxed">{detail.intro}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#service-quote" className={buttonOrange}>Request a quote</a>
                <CallButton className={buttonOutline} />
              </div>
            </div>
            <figure>
              <div className="mast-photo">
                <ResponsiveImage name={service.image} alt={service.alt} sizes="(min-width: 900px) 500px, 100vw" priority />
              </div>
              <figcaption className="mt-2 border-l-2 border-accent pl-3 text-sm leading-relaxed">{detail.jobCaption}</figcaption>
            </figure>
          </div>
        </section>
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 lg:grid-cols-2 lg:py-16">
          <section>
            <h2 className={sectionTitle}>{detail.section}</h2>
            <dl className="mt-5">
              {detail.tips.map(([label, text]) => (
                <div key={label} className="border-t py-4">
                  <dt className="font-bold text-primary">{label}</dt>
                  <dd className="mt-1 leading-relaxed">{text}</dd>
                </div>
              ))}
            </dl>
            <p>{detail.note}</p>
            <p className="mt-4">Our crew works from <Link className="underline" to="/locations/franklin-park/">Franklin Park</Link>. Check the <Link className="underline" to="/service-areas/">towns we serve</Link>, including <Link className="underline" to="/service-areas/chicago/">carpet cleaning in Chicago</Link>, <Link className="underline" to="/service-areas/naperville/">carpet cleaning in Naperville</Link>, <Link className="underline" to="/service-areas/schaumburg/">carpet cleaning in Schaumburg</Link> and <Link className="underline" to="/service-areas/evanston/">carpet cleaning in Evanston</Link>.</p>
            <p className="mt-4">Related services: <Link className="underline" to="/services/carpet-cleaning/">carpet cleaning</Link>, <Link className="underline" to="/services/upholstery-cleaning/">upholstery cleaning</Link>, <Link className="underline" to="/services/tile-grout-cleaning/">tile and grout cleaning</Link> and <Link className="underline" to="/services/pet-stain-odor-removal/">pet stain &amp; odor removal</Link>.</p>
            <Link className="mt-4 inline-block font-semibold text-primary underline" to={detail.guide}>{detail.guideLabel}</Link>
          </section>
          <div className="rounded-xl border p-5">
            <QuoteForm id="service-quote" heading={`Get a ${service.service.toLowerCase()} quote`} defaultService={service.service} compact />
          </div>
        </div>
      </main>
      <Footer />
      <StickyMobileBar scrollTo="service-quote" />
    </div>
  );
}
