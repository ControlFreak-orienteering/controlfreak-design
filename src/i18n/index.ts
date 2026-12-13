/**
 * The family's languages, shared by every app under controlfreak.se.
 *
 * Six languages: Swedish is the source, every text is written in Swedish first and
 * translated into English, Norwegian (bokmål), Finnish, Czech and French. The orienteering
 * terms of each language are listed in docs/orienteering-terms.md in this repository.
 *
 * This module holds only what every app needs in the same way: the codes, the names,
 * the tags for `<html lang>`, `Intl` and Open Graph, each language's address, and how
 * a browser's language list is matched. Each app keeps its own texts and its own way
 * of declaring them.
 */

/** A language of the family, by its code. */
export type Lang = "sv" | "en" | "no" | "fi" | "cs" | "fr";

/** The languages in the order pickers show them. Swedish is the source. */
export const LANGS: readonly Lang[] = ["sv", "en", "no", "fi", "cs", "fr"];

/** The language the apps are written in. */
export const SOURCE_LANG: Lang = "sv";

/** Each language's name in that language, as language pickers do. */
export const LANG_LABELS: Record<Lang, string> = {
  sv: "Svenska",
  en: "English",
  no: "Norsk",
  fi: "Suomi",
  cs: "Čeština",
  fr: "Français",
};

/** The code in `<html lang>` and `hreflang`. Norwegian is written in bokmål, `nb`. */
export const HTML_LANG: Record<Lang, string> = {
  sv: "sv",
  en: "en",
  no: "nb",
  fi: "fi",
  cs: "cs",
  fr: "fr",
};

/** The locale for dates, numbers and sorting (`Intl`, `localeCompare`). */
export const LOCALE_TAG: Record<Lang, string> = {
  sv: "sv-SE",
  en: "en-GB",
  no: "nb-NO",
  fi: "fi-FI",
  cs: "cs-CZ",
  fr: "fr-FR",
};

/** The Open Graph locale (`og:locale`), which wants language_TERRITORY. */
export const OG_LOCALE: Record<Lang, string> = {
  sv: "sv_SE",
  en: "en_GB",
  no: "nb_NO",
  fi: "fi_FI",
  cs: "cs_CZ",
  fr: "fr_FR",
};

/** Each language's address. Swedish is the start page, the others one segment below. */
export const LANG_PATHS: Record<Lang, string> = {
  sv: "/",
  en: "/en",
  no: "/no",
  fi: "/fi",
  cs: "/cs",
  fr: "/fr",
};

/** Whether a value is one of the family's language codes. */
export function isLang(value: unknown): value is Lang {
  return (LANGS as readonly unknown[]).includes(value);
}

/**
 * The address of a page in a language: `langPath("en")` is `/en`, and
 * `langPath("en", "help")` is `/en/help`; for Swedish `/` and `/help`.
 */
export function langPath(lang: Lang, page = ""): string {
  const base = LANG_PATHS[lang];
  const sub = page.replace(/^\/+/, "");
  if (sub === "") return base;
  return base === "/" ? `/${sub}` : `${base}/${sub}`;
}

/**
 * The language an address decides, or `undefined` for an address that is not a
 * language's start page (e.g. `/resultat`), which follows the user's choice instead.
 */
export function langForPath(pathname: string): Lang | undefined {
  const path = pathname.replace(/\/+$/, "") || "/";
  return LANGS.find((lang) => LANG_PATHS[lang] === path);
}

/** Which of the family's languages a browser language tag's base belongs to. */
const BROWSER_TAGS: Record<string, Lang> = {
  sv: "sv",
  en: "en",
  nb: "no",
  nn: "no",
  no: "no",
  fi: "fi",
  cs: "cs",
  fr: "fr",
};

/**
 * The first of the family's languages in a browser's language list (e.g.
 * `navigator.languages`), read in order so that "de, sv, en" gives Swedish; or
 * `undefined` when none of them is there.
 */
export function matchBrowserLang(tags: readonly string[]): Lang | undefined {
  for (const tag of tags) {
    const base = tag.toLowerCase().split("-")[0] ?? "";
    const lang = BROWSER_TAGS[base];
    if (lang) return lang;
  }
  return undefined;
}

/**
 * The language to use when the address does not say: a stored choice wins; otherwise
 * the browser's list is read in order and the first language we have wins; otherwise
 * `fallback`. Swedish is the default fallback, being the language the apps are
 * written in; an app whose users are mostly abroad may prefer English.
 */
export function resolveLang(
  preferred: readonly string[],
  stored: unknown,
  fallback: Lang = SOURCE_LANG,
): Lang {
  if (isLang(stored)) return stored;
  return matchBrowserLang(preferred) ?? fallback;
}

/**
 * The browser's language list, with `language` as a fallback for the older browsers
 * that lack `languages`; empty where there is no browser (on the server).
 */
export function browserLanguages(): readonly string[] {
  if (typeof navigator === "undefined") return [];
  return navigator.languages ?? (navigator.language ? [navigator.language] : []);
}

/** The papers an ordinary printer holds: A4, or Letter in North America. */
export type LocalPaper = "a4" | "letter";

/**
 * American zones where A4 is the paper: Argentina, Bolivia, Brazil, Ecuador, the Guianas,
 * Paraguay, Peru, Uruguay, Greenland and the French islands. By the last part of the name,
 * since the older names lack the country ("America/Buenos_Aires").
 */
const A4_ZONES =
  /^America\/(?:Argentina\/.+|(?:Buenos_Aires|Catamarca|Cordoba|Jujuy|Mendoza|Rosario|La_Paz|Araguaina|Bahia|Belem|Boa_Vista|Campo_Grande|Cuiaba|Eirunepe|Fortaleza|Maceio|Manaus|Noronha|Porto_Acre|Porto_Velho|Recife|Rio_Branco|Santarem|Sao_Paulo|Guayaquil|Cayenne|Guyana|Paramaribo|Asuncion|Lima|Montevideo|Danmarkshavn|Godthab|Nuuk|Scoresbysund|Thule|Guadeloupe|Marigot|Martinique|Miquelon|St_Barthelemy))$/;

/**
 * The paper in the printers where the user is: Letter in the American zones, Hawaii and the
 * Philippines, else A4. Read from the clock's time zone and not from the language, since
 * many browsers in Europe are set to American English.
 *
 * @param timeZone - The zone's name; the computer's own when not given.
 */
export function localPaper(timeZone: string | undefined = computerTimeZone()): LocalPaper {
  if (!timeZone) return "a4";
  if (/^(?:Pacific\/Honolulu|Asia\/Manila|US\/.+|Canada\/.+)$/.test(timeZone)) return "letter";
  return timeZone.startsWith("America/") && !A4_ZONES.test(timeZone) ? "letter" : "a4";
}

function computerTimeZone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
}
