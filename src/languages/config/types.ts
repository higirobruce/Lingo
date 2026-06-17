export interface AlphabetEntry {
  letter: string;
  name: string;
  transliteration: string;
  sound: string;
}

export interface LanguageConfig {
  code: string;
  name: string;
  nativeName: string;
  script: string;
  direction: "ltr" | "rtl";
  fontFamily: string;
  accentSystem: string;
  notes: string;
  pronunciationGuide: string;
  alphabet: AlphabetEntry[];
}
