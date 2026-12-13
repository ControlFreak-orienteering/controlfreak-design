/**
 * Text in the PDFs the apps draw with jsPDF. Its built-in Helvetica has only the
 * Windows-1252 letters: Swedish, Norwegian and Finnish fit, Czech and Polish do not. For
 * those the family's own font is put into the file, see `assets/fonts/pdf-sans-*.ttf`.
 *
 * jsPDF is not imported: the app passes in its document.
 */
/** Documents that got the font from `addPdfFont`. */
const withFont = new WeakSet();
/** Windows-1252, the letters Helvetica in a PDF has. */
const HELVETICA = /^[ -~ -ÿ€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ]*$/;
/** The letters in `assets/fonts/pdf-sans-*.ttf`, see `scripts/gen-pdf-fonts.py`. */
const OWN_FONT = /^[ -~ -žǺ-țЀ-џҊ-ҥҨ-ӿẀ-ẅẞỲ-ỹ–—‘’‚“”„†•…‹›€₴₽№™−]*$/;
/** Whether a text has letters that Helvetica lacks and the font has. */
export function needsPdfFont(text) {
    return [...text.normalize("NFC")].some((ch) => !HELVETICA.test(ch) && OWN_FONT.test(ch));
}
/** Fetches the font's files from the addresses the app's bundler gave them. */
export async function loadPdfFont(urls) {
    const get = async (url) => {
        const answer = await fetch(url);
        if (!answer.ok)
            throw new Error(`The PDF font could not be fetched (${answer.status})`);
        return answer.arrayBuffer();
    };
    const [regular, bold] = await Promise.all([get(urls.regular), get(urls.bold)]);
    return { regular, bold };
}
function base64(bytes) {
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
export function addPdfFont(pdf, font) {
    for (const [file, style] of [
        ["regular", "normal"],
        ["bold", "bold"],
    ]) {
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
export function pdfText(pdf, text) {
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
