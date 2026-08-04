type FilmPlayerProps = {
  youtubeId: string;
  startSeconds?: number;
};

/**
 * No custom cover/thumbnail here on purpose - the embed shows YouTube's own
 * native thumbnail and play button for whichever language is selected, so
 * there's nothing to keep in sync with four different movies.
 *
 * Sized by height first (min(60vh, width-derived-height)), not just width,
 * so the player + language row below it both fit inside the first 100vh
 * without scrolling on typical screens.
 */
export default function FilmPlayer({ youtubeId, startSeconds = 0 }: FilmPlayerProps) {
  return (
    // pt-* clears the fixed header (#header, z-index 9) - this used to come
    // for free from Plyr's own CSS on .plyr__video-embed, lost when Plyr was
    // removed in favor of a plain iframe.
    <div className="pt-28 md:pt-36">
      <div
        id="player"
        className="relative mx-auto overflow-hidden rounded-lg"
        style={{ height: "min(60vh, calc(80vw * 9 / 16))", aspectRatio: "16 / 9" }}
      >
        <iframe
          key={youtubeId}
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${youtubeId}?start=${startSeconds}`}
          title="Valavaara - Full Movie"
          allowFullScreen
          allow="autoplay; encrypted-media"
          loading="lazy"
        ></iframe>
      </div>
    </div>
  );
}
