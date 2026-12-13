// The letters of the PDFs: which font is needed, and what is written without it.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { addPdfFont, needsPdfFont, pdfText } from "../dist/pdf-text/index.js";

const font = (name) => {
  const b = readFileSync(new URL(`../assets/fonts/pdf-sans-${name}.ttf`, import.meta.url));
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
};

test("the font is needed for Czech, Polish and Cyrillic, not for the Nordic languages", () => {
  for (const text of ["Oddíl Plzeň", "Łódź", "Київ"]) assert.equal(needsPdfFont(text), true, text);
  for (const text of ["Åsa Öberg – Söderhamns OK", "Šimon Ž", "名前", ""]) {
    assert.equal(needsPdfFont(text), false, text);
  }
});

test("without the font accents are dropped, with it they stay", () => {
  const added = [];
  const pdf = { addFileToVFS: (n, b) => added.push(n, b.length), addFont: (...a) => added.push(a) };
  assert.equal(pdfText(pdf, "Oddíl Plzeň, Říčany"), "Oddíl Plzen, Rícany");
  assert.equal(pdfText(pdf, "Åsa 名前"), "Åsa ??");
  addPdfFont(pdf, { regular: font("regular"), bold: font("bold") });
  assert.deepEqual(added[2], ["pdf-sans-regular.ttf", "helvetica", "normal"]);
  assert.deepEqual(added[5], ["pdf-sans-bold.ttf", "helvetica", "bold"]);
  assert.equal(pdfText(pdf, "Oddíl Plzeň, Říčany"), "Oddíl Plzeň, Říčany");
  assert.equal(pdfText(pdf, "Åsa 名前"), "Åsa ??");
});

test("the font files hold every letter pdfText lets through", () => {
  for (const name of ["regular", "bold"]) {
    const has = characters(new DataView(font(name)));
    const pdf = { addFileToVFS() {}, addFont() {} };
    addPdfFont(pdf, { regular: new ArrayBuffer(0), bold: new ArrayBuffer(0) });
    for (let code = 0x20; code < 0x2300; code++) {
      const ch = String.fromCodePoint(code);
      if (ch !== "?" && ch.normalize("NFC") === ch && pdfText(pdf, ch) === ch) {
        assert.ok(has(code), `${name} lacks U+${code.toString(16)}`);
      }
    }
  }
});

/** Whether a TrueType file has a character, from its cmap table in format 4. */
function characters(view) {
  const tables = view.getUint16(4);
  let cmap = 0;
  for (let i = 0; i < tables; i++) {
    if (view.getUint32(12 + i * 16) === 0x636d6170) cmap = view.getUint32(12 + i * 16 + 8);
  }
  for (let i = 0; i < view.getUint16(cmap + 2); i++) {
    const at = cmap + view.getUint32(cmap + 4 + i * 8 + 4);
    if (view.getUint16(at) !== 4) continue;
    const twice = view.getUint16(at + 6);
    return (code) => {
      for (let s = 0; s < twice; s += 2) {
        if (code > view.getUint16(at + 14 + s)) continue;
        return code >= view.getUint16(at + 16 + twice + s);
      }
      return false;
    };
  }
  throw new Error("no cmap in format 4");
}
