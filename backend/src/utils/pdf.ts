import { PDFParse } from "pdf-parse";

export const getPdfPages = async (fileBuffer: Buffer) => {
  const parser = new PDFParse({ data: fileBuffer });
  const data = await parser.getText();
  const pages = data.pages;
  return pages;
};
