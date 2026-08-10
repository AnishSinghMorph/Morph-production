import type { LanguageKey } from "./languages";
import { LANGUAGES } from "./languages";

type LanguageSelectorProps = {
  selected: LanguageKey;
  onSelect: (lang: LanguageKey) => void;
};

/**
 * "Now streaming in" row below the film player. Each language has its own
 * uploaded movie, so picking one actually swaps the embedded video.
 *
 * Styling (including the native <button> chrome reset that preflight would
 * normally handle) lives in the legacy film.css under .film__languages*,
 * matching the static site.
 */
export default function LanguageSelector({ selected, onSelect }: LanguageSelectorProps) {
  return (
    <div className="film__languages font-nitti">
      <p className="film__languages__label">Now streaming in</p>
      <div className="film__languages__row">
        {LANGUAGES.map(({ key }) => {
          const isActive = key === selected;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-pressed={isActive}
              className={isActive ? "active" : undefined}
            >
              {key}
            </button>
          );
        })}
      </div>
    </div>
  );
}
