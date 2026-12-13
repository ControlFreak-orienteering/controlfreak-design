/** What the camera problems say, in the family's six languages. */

import type { Lang } from "../i18n/index.js";
import type { CameraProblem } from "./problem.js";

export const CAMERA_PROBLEM_TEXTS: Record<Lang, Record<CameraProblem, string>> = {
  sv: {
    insecure: "Kameran kan bara användas när sidan är öppnad med https.",
    unsupported: "Den här webbläsaren kan inte använda kameran.",
    denied: "Kameran är inte tillåten för sidan. Tillåt kameran i webbläsarens inställningar för sidan och försök igen.",
    notFound: "Ingen kamera hittades.",
    failed: "Kameran gick inte att starta. Den kan vara upptagen av en annan app.",
  },
  en: {
    insecure: "The camera can only be used when the page is opened over https.",
    unsupported: "This browser cannot use the camera.",
    denied: "The camera is not allowed for this page. Allow the camera in the browser's settings for the page and try again.",
    notFound: "No camera was found.",
    failed: "The camera could not be started. Another app may be using it.",
  },
  no: {
    insecure: "Kameraet kan bare brukes når siden er åpnet med https.",
    unsupported: "Denne nettleseren kan ikke bruke kameraet.",
    denied: "Kameraet er ikke tillatt for siden. Tillat kameraet i nettleserens innstillinger for siden og prøv igjen.",
    notFound: "Fant ikke noe kamera.",
    failed: "Kameraet kunne ikke startes. Det kan være i bruk av en annen app.",
  },
  fi: {
    insecure: "Kameraa voi käyttää vain, kun sivu on avattu https-yhteydellä.",
    unsupported: "Tämä selain ei voi käyttää kameraa.",
    denied: "Kamera ei ole sallittu tälle sivulle. Salli kamera selaimen sivuasetuksista ja yritä uudelleen.",
    notFound: "Kameraa ei löytynyt.",
    failed: "Kameraa ei voitu käynnistää. Jokin toinen sovellus voi käyttää sitä.",
  },
  cs: {
    insecure: "Fotoaparát lze použít jen tehdy, když je stránka otevřena přes https.",
    unsupported: "Tento prohlížeč nemůže použít fotoaparát.",
    denied: "Fotoaparát není pro tuto stránku povolen. Povolte ho v nastavení stránky v prohlížeči a zkuste to znovu.",
    notFound: "Nebyl nalezen žádný fotoaparát.",
    failed: "Fotoaparát nešlo spustit. Možná ho používá jiná aplikace.",
  },
  fr: {
    insecure: "La caméra ne peut être utilisée que lorsque la page est ouverte en https.",
    unsupported: "Ce navigateur ne peut pas utiliser la caméra.",
    denied: "La caméra n'est pas autorisée pour cette page. Autorisez la caméra dans les réglages du navigateur pour la page et réessayez.",
    notFound: "Aucune caméra n'a été trouvée.",
    failed: "La caméra n'a pas pu démarrer. Une autre appli l'utilise peut-être.",
  },
};
