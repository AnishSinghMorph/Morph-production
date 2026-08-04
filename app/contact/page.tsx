import type { Metadata } from "next";
import "@/styles/legacy/contact.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Loader from "@/components/Loader";

export const metadata: Metadata = {
  title: "Contact us | Morph Productions",
  description:
    "Discover Morph Productions, a cutting-edge film and technology company specializing in commercial films, corporate videos, immersive experiences, and innovative storytelling. Redefining creativity since 2009.",
};

export default function ContactPage() {
  return (
    <>
      <Loader />

      <Header logoFill="light" copyrightYear={2019} />

      <section className="row text-center intro fit-screen">
        <p>
          For information on production services, <br />
          get in touch with us at <br />
          <span>
            <a href="mailto:contact@morphproductions.in">contact@morphproductions.in</a>
          </span>
        </p>
      </section>

      <Footer />
    </>
  );
}
