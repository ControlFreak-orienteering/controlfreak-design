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
/** Whether a text has letters that Helvetica lacks and the font has. */
export declare function needsPdfFont(text: string): boolean;
/** Fetches the font's files from the addresses the app's bundler gave them. */
export declare function loadPdfFont(urls: {
    regular: string;
    bold: string;
}): Promise<PdfFont>;
/**
 * Puts the font into the document in Helvetica's place, so that the drawing code's
 * `setFont("helvetica", "normal" | "bold")` gives it. Call before the first `setFont`.
 */
export declare function addPdfFont(pdf: FontDocument, font: PdfFont): void;
/**
 * The text with only letters the document's font has: another letter is written without its
 * accent ("ř" as "r"), or as "?" when that does not help.
 */
export declare function pdfText(pdf: object, text: string): string;
