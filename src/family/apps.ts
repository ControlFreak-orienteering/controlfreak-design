/**
 * The apps of the family, as the app switcher and the hub list them.
 *
 * Names are never translated. "ControlFreak" is written in the text colour and the
 * app's own word after it in the app's accent colour (see `FamilyName`). The one-line
 * descriptions are the same as on controlfreak.se.
 */

import { langPath, type Lang } from "../i18n/index.js";

/** Which app a page belongs to. `hub` is controlfreak.se itself. */
export type FamilyAppId =
  | "controlfreak"
  | "event"
  | "startklocka"
  | "live"
  | "run"
  | "diff"
  | "convert"
  | "hub";

/** The colour of the app's own word in its name. */
export type FamilyAccent = "purple" | "orange";

/** An app in the family. */
export type FamilyApp = {
  id: FamilyAppId;
  /** The app's address. */
  url: string;
  /** The whole name, for places that cannot colour the app's word. */
  name: string;
  /** The first part of the name, in the text colour; "" for none. */
  base: string;
  /** The app's own word, in `accent`; "" when the name has no accent part. */
  word: string;
  accent?: FamilyAccent;
  /** What the app does, one line. */
  what: Record<Lang, string>;
};

/** The apps in the order the hub lists them: the way a competition is made. */
export const FAMILY_APPS: readonly FamilyApp[] = [
  {
    id: "controlfreak",
    url: "https://course.controlfreak.se",
    name: "ControlFreak",
    base: "ControlFreak",
    word: "",
    what: {
      sv: "Sätt ut kontroller, skriv kontrolldefinitioner och skriv ut banorna.",
      en: "Place controls, write control descriptions and print the courses.",
      no: "Sett ut poster, skriv postbeskrivelser og skriv ut løypene.",
      fi: "Sijoita rastit, kirjoita rastimääritteet ja tulosta radat.",
      cs: "Rozmístěte kontroly, napište popisy kontrol a vytiskněte tratě.",
      fr: "Placez les postes, rédigez les définitions des postes et imprimez les circuits.",
    },
  },
  {
    id: "event",
    url: "https://event.controlfreak.se",
    name: "ControlFreak Event",
    base: "ControlFreak",
    word: "Event",
    accent: "orange",
    what: {
      sv: "Anmälningar, lottning, brickavläsning och resultat.",
      en: "Entries, start draw, card readout and results.",
      no: "Påmeldinger, trekning, brikkeavlesing og resultater.",
      fi: "Ilmoittautumiset, arvonta, korttien luku ja tulokset.",
      cs: "Přihlášky, losování, vyčítání čipů a výsledky.",
      fr: "Inscriptions, tirage au sort, lecture des puces et résultats.",
    },
  },
  {
    id: "startklocka",
    url: "https://start.controlfreak.se",
    name: "ControlFreak Start",
    base: "ControlFreak",
    word: "Start",
    accent: "orange",
    what: {
      sv: "Startklocka: visar starttiden, piper inför varje start och läser upp vem som startar.",
      en: "Start clock: shows the start time, beeps before every start and reads out who starts.",
      no: "Startklokke: viser starttiden, piper før hver start og leser opp hvem som starter.",
      fi: "Lähtökello: näyttää lähtöajan, piippaa ennen jokaista lähtöä ja lukee lähtijät ääneen.",
      cs: "Startovní hodiny: ukazují čas startu, pípají před každým startem a čtou, kdo startuje.",
      fr: "Horloge de départ : affiche l'heure de départ, bipe avant chaque départ et annonce qui part.",
    },
  },
  {
    id: "live",
    url: "https://live.controlfreak.se",
    name: "ControlFreak Live",
    base: "ControlFreak",
    word: "Live",
    accent: "orange",
    what: {
      sv: "Liveresultat med sträcktider, passeringar och löpare i skogen, från Event och Run.",
      en: "Live results with split times, passings and runners out on the course, from Event and Run.",
      no: "Liveresultater med mellomtider, passeringer og løpere i skogen, fra Event og Run.",
      fi: "Live-tulokset väliaikoineen, ohituksineen ja metsässä olevine suunnistajineen, Eventistä ja Runista.",
      cs: "Online výsledky s mezičasy, průchody a závodníky v lese, z Event a Run.",
      fr: "Résultats en direct avec temps intermédiaires, passages et coureurs encore en forêt, depuis Event et Run.",
    },
  },
  {
    id: "run",
    url: "https://run.controlfreak.se",
    name: "ControlFreak Run",
    base: "ControlFreak",
    word: "Run",
    accent: "orange",
    what: {
      sv: "Träning med virtuella kontroller: skanna QR-koden på kartan, så stämplar telefonen med GPS.",
      en: "Training with virtual controls: scan the QR code on the map, and your phone punches by GPS.",
      no: "Trening med virtuelle poster: skann QR-koden på kartet, så stempler telefonen med GPS.",
      fi: "Harjoittelu virtuaalirasteilla: skannaa kartan QR-koodi, niin puhelin leimaa GPS:llä.",
      cs: "Trénink s virtuálními kontrolami: naskenujte QR kód na mapě a telefon razí pomocí GPS.",
      fr: "Entraînement avec des postes virtuels : scannez le code QR sur la carte et le téléphone poinçonne par GPS.",
    },
  },
  {
    id: "diff",
    url: "https://diff.controlfreak.se",
    name: "ControlFreak Diff",
    base: "ControlFreak",
    word: "Diff",
    accent: "orange",
    what: {
      sv: "Jämför två versioner av en orienteringskarta och se vad som har ändrats.",
      en: "Compare two versions of an orienteering map and see what has changed.",
      no: "Sammenlign to versjoner av et orienteringskart og se hva som er endret.",
      fi: "Vertaile suunnistuskartan kahta versiota ja katso, mikä on muuttunut.",
      cs: "Porovnejte dvě verze orientační mapy a zjistěte, co se změnilo.",
      fr: "Comparez deux versions d'une carte d'orientation et voyez ce qui a changé.",
    },
  },
  {
    id: "convert",
    url: "https://convert.controlfreak.se",
    name: "ControlFreak Convert",
    base: "ControlFreak",
    word: "Convert",
    accent: "orange",
    what: {
      sv: "Konvertera banfiler mellan OCAD, Purple Pen, IOF XML och ControlFreak, och gör kartor till bilder.",
      en: "Convert course files between OCAD, Purple Pen, IOF XML and ControlFreak, and turn maps into images.",
      no: "Konverter løypefiler mellom OCAD, Purple Pen, IOF XML og ControlFreak, og gjør kart om til bilder.",
      fi: "Muunna ratatiedostoja OCADin, Purple Penin, IOF XML:n ja ControlFreakin välillä ja karttoja kuviksi.",
      cs: "Převádějte soubory tratí mezi OCAD, Purple Pen, IOF XML a ControlFreak a mapy na obrázky.",
      fr: "Convertissez des fichiers de circuits entre OCAD, Purple Pen, IOF XML et ControlFreak, et des cartes en images.",
    },
  },
];

/** The hub, controlfreak.se, with all the apps. */
export const FAMILY_HUB_URL = "https://controlfreak.se";

/** The family's Facebook page, linked from every footer. */
export const FAMILY_FACEBOOK_URL = "https://www.facebook.com/controlfreak.se";

/** The hub's page in a language, e.g. `https://controlfreak.se/en`. */
export function familyHubUrl(lang: Lang): string {
  return `${FAMILY_HUB_URL}${langPath(lang) === "/" ? "" : langPath(lang)}`;
}

/**
 * An app's start page in a language, e.g. `https://run.controlfreak.se/en`, so that the
 * language chosen in one app follows to the next: each app remembers its own choice per
 * subdomain, and without the language in the address the visitor lands in another one.
 * Every app in the family serves `/en`, `/no`, `/fi`, `/cs` and `/fr`.
 */
export function familyAppUrl(app: FamilyApp, lang: Lang): string {
  return `${app.url}${langPath(lang) === "/" ? "" : langPath(lang)}`;
}

/** The app with a given id; the hub is not among the apps. */
export function familyApp(id: Exclude<FamilyAppId, "hub">): FamilyApp {
  return FAMILY_APPS.find((app) => app.id === id)!;
}
