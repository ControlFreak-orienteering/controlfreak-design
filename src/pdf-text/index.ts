/**
 * Text in the PDFs the apps draw with jsPDF. Its built-in Helvetica has only the
 * Windows-1252 letters: Swedish, Norwegian and Finnish fit, Czech and Polish do not. For
 * those the family's own font is put into the file, see `assets/fonts/pdf-sans-*.ttf`.
 *
 * jsPDF is not imported: the app passes in its document.
 */

/** What is used of a jsPDF document. */
export interface FontDocument {
  addFileToVFS(name: string, base64: string): unknown;
  addFont(name: string, family: string, style: string): unknown;
}

/** The font's two files. */
export interface PdfFont {
  regular: ArrayBuffer;
  bold: ArrayBuffer;
}

/** Documents that got the font from `addPdfFont`. */
const withFont = new WeakSet<object>();

/** Windows-1252, the letters Helvetica in a PDF has. */
const HELVETICA = /^[ -~ -ÿ€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]*$/;
/** The letters in `assets/fonts/pdf-sans-*.ttf`, see `scripts/gen-pdf-fonts.py`. */
const OWN_FONT =
  /^[ -~ -žǺ-țЀ-џҊ-ҥҨ-ӿẀ-ẅẞỲ-ỹ–—‘’‚“”„†•…‹›€₴₽№™−]*$/;

/** Whether a text has letters that Helvetica lacks and the font has. */
export function needsPdfFont(text: string): boolean {
  return [...text.normalize("NFC")].some((ch) => !HELVETICA.test(ch) && OWN_FONT.test(ch));
}

/** Fetches the font's files from the addresses the app's bundler gave them. */
export async function loadPdfFont(urls: { regular: string; bold: string }): Promise<PdfFont> {
  const get = async (url: string) => {
    const answer = await fetch(url);
    if (!answer.ok) throw new Error(`The PDF font could not be fetched (${answer.status})`);
    return answer.arrayBuffer();
  };
  const [regular, bold] = await Promise.all([get(urls.regular), get(urls.bold)]);
  return { regular, bold };
}

function base64(bytes: Uint8Array): string {
  let binary = "";
  // In pieces: a whole font is too many arguments for one call.
  for (let i = 0; i < bytes.length; i += 8192) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  }
  return btoa(binary);
}

/**
 * Puts the font into the document in Helvetica's place, so that the drawing code's
 * `setFont("helvetica", "normal" | "bold")` gives it. Call before the first `setFont`.
 */
export function addPdfFont(pdf: FontDocument, font: PdfFont): void {
  for (const [file, style] of [
    ["regular", "normal"],
    ["bold", "bold"],
  ] as const) {
    const name = `pdf-sans-${file}.ttf`;
    pdf.addFileToVFS(name, base64(new Uint8Array(font[file])));
    pdf.addFont(name, "helvetica", style);
  }
  withFont.add(pdf);
}

/**
 * The text with only letters the document's font has: another letter is written without its
 * accent ("ř" as "r"), or as "?" when that does not help.
 */
export function pdfText(pdf: object, text: string): string {
  const has = withFont.has(pdf) ? OWN_FONT : HELVETICA;
  let out = "";
  for (const ch of text.normalize("NFC")) {
    if (has.test(ch)) {
      out += ch;
      continue;
    }
    const plain = ch.normalize("NFD").replace(/[̀-ͯ]/g, "");
    out += plain !== "" && has.test(plain) ? plain : "?";
  }
  return out;
}
