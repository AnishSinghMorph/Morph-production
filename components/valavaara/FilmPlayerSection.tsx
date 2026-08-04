"use client";

import { useState } from "react";
import FilmPlayer from "./FilmPlayer";
import LanguageSelector from "./LanguageSelector";
import { LANGUAGES, DEFAULT_LANGUAGE } from "./languages";

export default function FilmPlayerSection() {
  const [selected, setSelected] = useState(DEFAULT_LANGUAGE);
  const current = LANGUAGES.find((l) => l.key === selected) ?? LANGUAGES[0];

  return (
    <>
      <FilmPlayer youtubeId={current.youtubeId} startSeconds={current.startSeconds} />
      <LanguageSelector selected={selected} onSelect={setSelected} />
    </>
  );
}
