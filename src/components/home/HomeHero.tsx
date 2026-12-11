import { useState } from "react";
import { ArrowUpRight, MapPin, Play } from "lucide-react";
import QuoteFormDialog from "@/components/QuoteFormDialog";
import ResponsiveImage from "@/components/home/ResponsiveImage";
import { HERO_IMAGE_SIZES } from "@/lib/homeImages";

const video = "https://iframe.mediadelivery.net/embed/619469/fdc92897-83b6-4c5a-884d-5423d5c9910c?autoplay=true&preload=true";

export default function HomeHero() {
  const [playing, setPlaying] = useState(false);
  return (
    <section className="clean-hero">
      <div className="hero-copy">
        <a className="hero-location" href="/service-areas/"><MapPin size={15} />Serving Chicago &amp; the suburbs</a>
        <h1>Carpet cleaning in Chicago &amp; suburbs for <em>lived-in</em> homes.</h1>
        <p>From the hallway runner to the family sofa, our Franklin Park crew steam cleans carpet, area rugs, upholstery, tile and grout, and commercial carpet across Chicago and the suburbs. Carpet cleaning starts at <strong>$99.</strong> We are open Monday–Sunday, 7:00 AM–7:00 PM.</p>
        <QuoteFormDialog>
          <button type="button" className="book-clean">Request a cleaning <ArrowUpRight size={20} /></button>
        </QuoteFormDialog>
      </div>
      <figure className="hero-job">
        {playing ? (
          <iframe title="Ernest Steamers technician cleaning a carpet" src={video} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />
        ) : (
          <>
            <ResponsiveImage name="hero" alt="Ernest Steamers technician brushing a living room carpet with a drill and sprayer" sizes={HERO_IMAGE_SIZES} priority />
            <button onClick={() => setPlaying(true)} className="job-play" type="button"><Play size={15} fill="currentColor" /> Watch how we clean</button>
          </>
        )}
      </figure>
    </section>
  );
}
