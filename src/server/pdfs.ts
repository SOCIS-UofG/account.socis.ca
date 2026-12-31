import "server-only";
import { put } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { MOST_PDF_BYTES, PDF_TOO_BIG } from "@/components/pdf";
import { UploadError } from "./photos";

const PDF_START = "%PDF-";

/** Looks at the file itself, because the name and the type can say anything. */
function isPdf(bytes: Buffer): boolean {
  return bytes.subarray(0, PDF_START.length).toString("latin1") === PDF_START;
}

export async function uploadPdf(file: unknown): Promise<string> {
  if (!(file instanceof File) || file.size === 0) {
    throw new UploadError("Pick a PDF first.");
  }

  if (file.size > MOST_PDF_BYTES) {
    throw new UploadError(PDF_TOO_BIG);
  }

  const bytes = Buffer.from(await file.arrayBuffer());

  if (!isPdf(bytes)) {
    throw new UploadError("That file isn't a PDF.");
  }

  const { url } = await put(`${randomUUID()}.pdf`, bytes, {
    access: "public",
    contentType: "application/pdf",
  });

  return url;
}
