import type { Metadata } from "next";
import "@/styles/legacy/film.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import FilmPlayerSection from "@/components/valavaara/FilmPlayerSection";
import FilmCarousel from "@/components/valavaara/FilmCarousel";

export const metadata: Metadata = {
  title: "Valavaara - A Film by Morph Productions",
  description:
    "Valavaara is a compelling film about parental favoritism and its deep emotional impact. Through a heartfelt narrative, it explores sibling conflicts, the struggles of the overlooked child, and the unseen pressures on the favored one. A powerful story on the need for balance in parenting.",
};

export default function ValavaaraPage() {
  return (
    <>
      <link rel="preconnect" href="https://www.youtube-nocookie.com" crossOrigin="" />
      <link rel="dns-prefetch" href="https://www.youtube-nocookie.com" />

      {/* withBgDefault: the header sits over the plain white page background
          (the video was pushed below it to stop the collision), so it needs
          the dark logo/nav for contrast. That's exactly what the with-bg
          treatment does - and doing it this way rather than via an inline
          fill is what keeps the whole wordmark one colour. */}
      <Header withBgDefault copyrightYear={2022} />

      <article className="film">
        <meta itemProp="name" content="Valavaara" />
        <meta itemProp="image" content="https://morph-production.s3.ap-south-1.amazonaws.com/film_poster.jpg" />
        <meta itemProp="director" content="Sutan Gowda" />

        <FilmPlayerSection />

        <div className="film__info row font-nitti">
          <div className="col">
            <div>Year of production: 2026</div>
            <div>Date of Release: 30 January 2026</div>
            <div>Production company: Morph Productions</div>
          </div>
          <div className="col">
            <div>Starring: Master Vedik Kaushal, Master Shayan, Abhay, Malathesh, Harshitha Gowda</div>
          </div>
        </div>

        <div className="film__body row">
          <div className="film__poster">
            <img src="https://morph-production.s3.ap-south-1.amazonaws.com/film_poster.jpg" alt="Valavaara" />
          </div>
          <div className="film__texts">
            <h2 className="film__title">Valavaara</h2>
            <span className="film__director font-nitti">Sutan Gowda</span>
            <div className="film__desc">
              <p>
                Valavaara is a compelling film that explores the impact of parental favoritism. It tells the story of
                a family where unequal treatment of siblings creates emotional wounds and lasting conflicts. Through
                its heartfelt narrative, the film highlights the struggles of the overlooked child and the unseen
                pressures on the favored one, emphasizing the need for balance and fairness in parenting.
              </p>
            </div>
          </div>
        </div>
      </article>

      <section className="bg--blue carousel__section">
        <h3 className="carousel__section__title">Epic Scenes from the Silver Screen:</h3>
        <FilmCarousel />
      </section>

      <Footer />
    </>
  );
}
