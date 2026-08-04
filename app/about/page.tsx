import type { Metadata } from "next";
import "@/styles/legacy/about.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Loader from "@/components/Loader";
import IntroEffect from "@/components/IntroEffect";
import ParallaxImage from "@/components/ParallaxImage";
import ShowReel from "@/components/about/ShowReel";

export const metadata: Metadata = {
  title: "About us | Morph Productions",
  description:
    "Discover Morph Productions, a cutting-edge film and technology company specializing in commercial films, corporate videos, immersive experiences, and innovative storytelling. Redefining creativity since 2009.",
};

export default function AboutPage() {
  return (
    <>
      <Loader />

      <Header logoFill="light" withBgDefault copyrightYear={2022} />

      <section className="row section--half about-vision">
        <h1>
          <strong>Our Vision: Engineering the Future of Storytelling</strong>
        </h1>

        <p>
          At <strong>Morph Productions</strong>, we believe the most powerful stories are told with a whisper, not a
          shout. Inspired by the depth and subtlety of <i>New Wave</i> Malayalam cinema, we aim to bring the same
          narrative sophistication to the Kannada film industry and beyond.
        </p>

        <p>
          With an <strong>18-year legacy in Creative Technology</strong>, we remove the technical friction that often
          stands between a director&rsquo;s vision and the screen. Through{" "}
          <strong>AI-driven pre-visualization, immersive CGI, and smart production workflows,</strong> we empower
          storytellers to take creative risks—while delivering visually world-class, deeply engaging cinema.
        </p>

        <p>
          We don&rsquo;t just build films. <br />
          We <strong>engineer the bridge between intellectual depth and cinematic delight.</strong>
        </p>
      </section>

      <ShowReel />

      <IntroEffect
        className="text-center intro intro_desktop"
        paragraphs={[{ text: "We are always busy" }, { text: "Creating What's Next." }]}
      />

      <section className="text-center intro intro_mobile">
        <p>We are always busy</p>
        <p>Creating What&rsquo;s Next.</p>
      </section>

      <section className="row section--half">
        <hr />
        <p>
          Morph is a Creative Technology Company that produces &lsquo;Next Gen&rsquo; experiences for brands and
          enterprises around the world.
        </p>
        <p>
          We are a multidisciplinary team of Artists, Technology Experts, Brand Strategists, Usability Experts,
          Software Engineers, and Creative Thinkers. Our focus is to create dynamic solutions across multiples
          platforms, addressing our client&rsquo;s challenges. We are committed to delivering solutions to support
          our client&rsquo;s marketing and business objectives since 2008.
        </p>
      </section>

      <ParallaxImage src="https://morph-production.s3.ap-south-1.amazonaws.com/5L5A5783@1.5x.jpg" />

      <Footer />
    </>
  );
}
