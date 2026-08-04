export type LanguageKey = "Kannada" | "Hindi" | "Tamil" | "Telugu";

export const LANGUAGES: { key: LanguageKey; youtubeId: string; startSeconds: number }[] = [
  { key: "Kannada", youtubeId: "0HNt5F_lEq4", startSeconds: 0 },
  { key: "Hindi", youtubeId: "f6K89V1VGH4", startSeconds: 8 },
  { key: "Tamil", youtubeId: "aHneBgdc4KQ", startSeconds: 0 },
  { key: "Telugu", youtubeId: "KXth3Cikz0k", startSeconds: 0 },
];

export const DEFAULT_LANGUAGE: LanguageKey = "Kannada";
