// Renders the family header and footer on the server and checks the name, the tools,
// the switcher's list and that optional tools stay out when not given.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { FAMILY_APPS, FamilyFooter, FamilyHeader, FamilyName, familyHubUrl } from "../dist/family/index.js";

test("the name is the family's way: Control, Freak in purple and the app's word in its accent", () => {
  assert.equal(
    renderToStaticMarkup(createElement(FamilyName, { app: "event" })),
    '<span class="cf-family-name">Control<span class="cf-family-freak">Freak</span> <span class="cf-family-accent-orange">Event</span></span>',
  );
  assert.match(renderToStaticMarkup(createElement(FamilyName, { app: "run" })), /cf-family-accent-orange">Run</);
  assert.equal(renderToStaticMarkup(createElement(FamilyName, { app: "controlfreak" })), '<span class="cf-family-name">Control<span class="cf-family-freak">Freak</span></span>');
  assert.match(renderToStaticMarkup(createElement(FamilyName, { app: "startklocka" })), /Control<span class="cf-family-freak">Freak<\/span> <span class="cf-family-accent-orange">Start</);
});

test("the header shows the tools it is given, in the language it is given", () => {
  const html = renderToStaticMarkup(
    createElement(FamilyHeader, {
      app: "event",
      lang: "en",
      langHref: (l) => (l === "sv" ? "/" : `/${l}`),
      theme: { dark: false, onToggle: () => {} },
      manualHref: "/manual",
      onFeedback: () => {},
      children: "Vårspringet 2026",
    }),
  );
  assert.match(html, /<header class="cf-family-header"/);
  assert.match(html, /aria-label="The apps"/);
  assert.match(html, /aria-label="Language: English"/);
  assert.match(html, /aria-label="Dark mode"/);
  assert.match(html, /href="\/manual"[^>]*aria-label="User guide"/);
  assert.match(html, /aria-label="Send feedback"/);
  assert.match(html, /cf-family-middle">Vårspringet 2026</);
  assert.match(html, /aria-label="To the start page"/);
});

test("tools that are not given are not there, and compact mode has one menu button", () => {
  const html = renderToStaticMarkup(createElement(FamilyHeader, { app: "run", lang: "sv", compact: true }));
  assert.match(html, /cf-family-compact/);
  assert.match(html, /aria-label="Meny"/);
  assert.doesNotMatch(html, /Mörkt läge|Manual|Skicka feedback|Språk/);
});

test("the links to the apps and the languages are in the page even with the menus closed", () => {
  const html = renderToStaticMarkup(
    createElement(FamilyHeader, { app: "event", lang: "sv", langHref: (l) => `/${l}` }),
  );
  assert.match(html, /<div[^>]*class="cf-family-pop cf-family-apps" hidden=""/);
  assert.match(html, /href="https:\/\/run.controlfreak.se"/);
  // React writes the attribute as hrefLang; browsers read it case-insensitively.
  assert.match(html, /href="\/fi" hrefLang="fi" lang="fi"/);
  // The marks in the closed menu are fetched when it opens, not preloaded from the other apps.
  assert.match(html, /<img[^>]*src="https:\/\/run.controlfreak.se\/app-mark.svg"[^>]*loading="lazy"/);
  // The language follows into the other apps.
  const english = renderToStaticMarkup(createElement(FamilyHeader, { app: "event", lang: "en" }));
  assert.match(english, /href="https:\/\/run.controlfreak.se\/en"/);
  assert.match(english, /href="https:\/\/live.controlfreak.se\/en"/);
  // The hub lists the apps itself and gets no switcher.
  const hub = renderToStaticMarkup(createElement(FamilyHeader, { app: "hub", lang: "sv" }));
  assert.doesNotMatch(hub, /cf-family-apps/);
  assert.match(hub, />controlfreak.se</);
});

test("an app can give the header another name than the family list's", () => {
  const html = renderToStaticMarkup(
    createElement(FamilyHeader, { app: "startklocka", lang: "sv", name: { base: "Startklocka", word: "", accent: "purple" } }),
  );
  assert.match(html, /cf-family-home[^>]*>.*<span class="cf-family-name">Startklocka</);
  // The switcher still lists the app under the family's name.
  assert.match(html, /cf-family-app-title"><span class="cf-family-name">Control<span class="cf-family-freak">Freak<\/span> <span class="cf-family-accent-orange">Start</);
});

test("the switcher lists every app and the hub", () => {
  assert.deepEqual(
    FAMILY_APPS.map((a) => a.id),
    ["controlfreak", "event", "startklocka", "live", "run", "diff", "convert"],
  );
  for (const app of FAMILY_APPS) {
    for (const lang of ["sv", "en", "no", "fi", "cs", "fr"]) assert.equal(typeof app.what[lang], "string");
  }
  assert.equal(familyHubUrl("sv"), "https://controlfreak.se");
  assert.equal(familyHubUrl("cs"), "https://controlfreak.se/cs");
});

test("the footer has the credit, the hub, Facebook, the licences and the version", () => {
  const html = renderToStaticMarkup(
    createElement(FamilyFooter, { lang: "no", licensesHref: "/licenser", version: "2026-10-20" }),
  );
  assert.match(html, />Laget av</);
  assert.match(html, /href="https:\/\/controlfreak.se\/no">controlfreak.se</);
  assert.match(html, /href="https:\/\/www.facebook.com\/controlfreak.se"[^>]*title="ControlFreak på Facebook"[^>]*>Facebook</);
  assert.match(html, /href="\/licenser">Lisenser</);
  assert.match(html, /Versjon 2026-10-20/);
  const bare = renderToStaticMarkup(createElement(FamilyFooter, { lang: "sv" }));
  assert.doesNotMatch(bare, /Licenser|Version/);
  assert.match(bare, />Facebook</);
});

test("the header shows the app's own mark when given, and the switcher the others' from their addresses", () => {
  const html = renderToStaticMarkup(
    createElement(FamilyHeader, { app: "event", lang: "sv", markSrc: "data:image/svg+xml,own" }),
  );
  // The app's own mark, bundled with the app: in the header and on its own row.
  assert.equal(html.split('src="data:image/svg+xml,own"').length - 1, 2);
  for (const app of FAMILY_APPS.filter((a) => a.id !== "event")) {
    assert.ok(html.includes(`src="${app.url}/app-mark.svg"`), app.id);
  }
  // Without one, the family's mark is drawn inline.
  const plain = renderToStaticMarkup(createElement(FamilyHeader, { app: "controlfreak", lang: "sv" }));
  assert.match(plain, /cf-family-home"[^>]*><svg viewBox="0 0 32 32"/);
});
