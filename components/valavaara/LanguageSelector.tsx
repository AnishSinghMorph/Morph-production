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
 * Tailwind's preflight reset is disabled site-wide (to protect the legacy
 * CSS), so native <button> chrome has to be reset explicitly here rather
 * than relying on preflight to do it.
 */
export default function LanguageSelector({ selected, onSelect }: LanguageSelectorProps) {
  return (
    <div className="mx-auto mt-1.5 w-full max-w-xl text-center font-nitti">
      <p className="mb-1.5 text-sm uppercase tracking-wide text-[#0a1622]/50">Now streaming in</p>
      <div className="flex flex-wrap justify-center gap-3">
        {LANGUAGES.map(({ key }) => {
          const isActive = key === selected;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-pressed={isActive}
              className={`cursor-pointer appearance-none rounded-full border px-4 py-1.5 text-sm font-inherit transition-colors ${
                isActive
                  ? "border-transparent bg-[#c8891c] text-white"
                  : "border-[#0a1622]/20 bg-transparent text-[#0a1622]/55 hover:border-[#c8891c] hover:text-[#c8891c]"
              }`}
            >
              {key}
            </button>
          );
        })}
      </div>
    </div>
  );
}
