import "@/styles/legacy/home.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Loader from "@/components/Loader";
import IntroEffect from "@/components/IntroEffect";
import ButtonEffect from "@/components/ButtonEffect";
import LazyBackground from "@/components/LazyBackground";
import ScrollScrubVideo from "@/components/ScrollScrubVideo";
import ScrollCue from "@/components/ScrollCue";

export default function HomePage() {
  return (
    <>
      <link
        rel="preload"
        as="fetch"
        href="/assets/video/Optimized-Web-Banner-1.mp4"
        type="video/mp4"
        crossOrigin=""
      />

      <Loader />

      <Header logoFill="dark" copyrightYear={2022} />

      <ScrollScrubVideo
        id="intro-video"
        containerClassName="intro-container"
        sources={[
          { src: "/assets/video/Optimized-Web-Banner-1.mp4", media: "(min-width: 768px)" },
          { src: "/assets/video/mobile-banner.mp4" },
        ]}
        poster="https://morph-production.s3.ap-south-1.amazonaws.com/intro_2/001.jpg"
        scrollLength={{ desktop: 4500, mobile: 3000 }}
        refreshPriority={2}
        deferUntilNearTop
      >
        <ScrollCue />
      </ScrollScrubVideo>

      <section className="row testimonials bg--blue">
        <div className="testimonial">
          <div className="testimonial__texts">
            <IntroEffect
              as="div"
              className="testimonial__quote"
              paragraphs={[
                {
                  text: "Since 2008, Morph has been at the forefront of film production, specializing in corporate and short films, driven by our enduring motto ",
                },
                { text: "Creating What's Next.", className: "text-yellow" },
              ]}
            />
            <br />
          </div>
        </div>
      </section>

      <LazyBackground
        className="parallax parallax--16-9"
        src="https://morph-production.s3.ap-south-1.amazonaws.com/5L5A8148@1.5x.png"
      />

      <section className="row film-incentives">
        <div className="film-incentives__inner">
          <h2>Elevating narratives, redefining perspectives.</h2>
          <p>
            We have delivered over a 1000 projects for about a 100 brands, enterprises and agencies, across 10
            countries.
          </p>
        </div>
      </section>

      <LazyBackground
        className="parallax parallax--16-9"
        src="https://morph-production.s3.ap-south-1.amazonaws.com/5L5A4635@1.5x.jpg"
      />

      <section className="row the-landscapes">
        <div className="the-landscapes__inner">
          <p>
            Beyond films, we craft innovative solutions - applications, spatial experiences for experience centers,
            phygital experiences for events, and immersive storytelling. By blending cutting-edge technology with
            your objectives, we deliver impactful and tailored experiences.
          </p>
          <ButtonEffect href="/about">Learn more ↗</ButtonEffect>
        </div>
      </section>

      <IntroEffect
        className="text-intro text-center bg--blue"
        paragraphs={[
          {
            text: "Our journey continues as we venture into feature films, aspiring to become a world-class production house.",
            className: "mb-0",
          },
          {
            text: "At Morph Productions, we are committed to creating unforgettable cinema by leveraging ultra-modern technologies and refined processes.",
            className: "mb-0",
          },
          { text: "Our mission is to be a catalyst for change in the industry." },
          { text: "Introducing ", className: "text-yellow one" },
          { text: "MORPH PRODUCTIONS", className: "text-yellow" },
        ]}
      />

      <ScrollScrubVideo
        id="outro-video"
        containerClassName="outro-container"
        sources={[{ src: "/assets/video/morph-logo.mp4" }]}
        scrollLength={{ desktop: 3500, mobile: 2500 }}
        refreshPriority={1}
      />

      <Footer />
    </>
  );
}
