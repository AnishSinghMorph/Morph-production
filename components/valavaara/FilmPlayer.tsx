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
  // Sizing, header clearance and the iframe fill all live in the legacy
  // film.css (.film__player), matching the static site rather than being
  // re-expressed in Tailwind here.
  return (
    <div className="film__player">
      <iframe
        key={youtubeId}
        src={`https://www.youtube-nocookie.com/embed/${youtubeId}?start=${startSeconds}`}
        title="Valavaara - Full Movie"
        allowFullScreen
        allow="autoplay; encrypted-media"
        loading="lazy"
      ></iframe>
    </div>
  );
}
