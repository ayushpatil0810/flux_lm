import { extractText, getDocumentProxy } from "unpdf";

export interface ParsedPdfResult {
  text: string;
  totalPages: number;
  pages: string[];
}

/**
 * Extracts text content and page metadata from a PDF file buffer locally using unpdf.
 *
 * @param data - PDF binary data (Buffer, Uint8Array, or ArrayBuffer).
 * @returns Extracted text content and total page count.
 */
export async function parsePdf(
  data: Buffer | Uint8Array | ArrayBuffer,
): Promise<ParsedPdfResult> {
  const pdf = await getDocumentProxy(new Uint8Array(data));
  const { text: pages, totalPages } = await extractText(pdf, { mergePages: false });
  return {
    text: pages.join("\n\n").trim(),
    pages,
    totalPages,
  };
}
