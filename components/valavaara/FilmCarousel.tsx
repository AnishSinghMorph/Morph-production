"use client";

import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";

const IMAGES = Array.from(
  { length: 10 },
  (_, i) => `https://morph-production.s3.ap-south-1.amazonaws.com/Image_${i + 1}.png`
);

export default function FilmCarousel() {
  const [emblaRef] = useEmblaCarousel({ loop: true, align: "center" }, [
    Autoplay({ delay: 4000, stopOnInteraction: false }),
  ]);

  return (
    <div className="film__carousel overflow-hidden" ref={emblaRef}>
      <div className="flex">
        {IMAGES.map((src, i) => (
          <div className="min-w-0 shrink-0 basis-full sm:basis-1/2 lg:basis-1/3" key={src}>
            <div className="film__carousel__item">
              <div className="film__carousel__item__inner">
                <img
                  src={src}
                  alt="Poster"
                  loading={i === 0 ? "eager" : "lazy"}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
