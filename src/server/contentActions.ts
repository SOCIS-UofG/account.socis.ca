"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { type Result } from "@/ui/forms/useAction";
import { toWebLink } from "@/ui/links";
import { LINK_NAMES } from "@/ui/siteLinks";
import { db } from "./db";
import { catchUploadErrors, getFirstError, GONE, NOT_ALLOWED } from "./forms";
import { PERMISSIONS } from "./permissions";
import { uploadPdf } from "./pdfs";
import { deleteUpload } from "./photos";
import { getUserWho } from "./session";

const LONGEST_LINK = 1000;
const LONGEST_PDF_NAME = 60;

const idSchema = z.string().min(1);
const linkNameSchema = z.enum(LINK_NAMES);
const linkSchema = z.string().max(LONGEST_LINK, "That link's too long.");
const pdfNameSchema = z
  .string()
  .trim()
  .min(1, "Give it a name first.")
  .max(LONGEST_PDF_NAME, "That name's too long.");

export async function saveLink(
  rawName: string,
  rawUrl: string,
): Promise<Result> {
  if (!(await getUserWho(PERMISSIONS.admin))) {
    return NOT_ALLOWED;
  }

  const name = linkNameSchema.parse(rawName);
  const parsed = linkSchema.safeParse(rawUrl);

  if (!parsed.success) {
    return getFirstError(parsed.error);
  }

  const url = toWebLink(parsed.data);

  if (!url) {
    return { error: "That isn't a link." };
  }

  await db.siteLink.upsert({
    where: { name },
    create: { name, url },
    update: { url },
  });
  revalidatePath("/", "layout");

  return { message: "Saved." };
}

/** Uploads, saves, and cleans up the upload again if saving didn't work. */
async function saveUpload(
  file: unknown,
  save: (url: string) => Promise<unknown>,
): Promise<void> {
  const url = await uploadPdf(file);

  try {
    await save(url);
  } catch (error) {
    await deleteUpload(url);

    throw error;
  }
}

export async function addPdf(form: FormData): Promise<Result> {
  if (!(await getUserWho(PERMISSIONS.admin))) {
    return NOT_ALLOWED;
  }

  const parsed = pdfNameSchema.safeParse(form.get("name"));

  if (!parsed.success) {
    return getFirstError(parsed.error);
  }

  const result = await catchUploadErrors(() =>
    saveUpload(form.get("file"), (url) =>
      db.pdf.create({ data: { name: parsed.data, url } }),
    ),
  );

  revalidatePath("/admin");

  return result.error ? result : { message: "Added." };
}

export async function replacePdf(form: FormData): Promise<Result> {
  if (!(await getUserWho(PERMISSIONS.admin))) {
    return NOT_ALLOWED;
  }

  const id = idSchema.parse(form.get("id"));
  const old = await db.pdf.findUnique({ where: { id } });

  if (!old) {
    return GONE;
  }

  const result = await catchUploadErrors(async () => {
    await saveUpload(form.get("file"), (url) =>
      db.pdf.update({ where: { id }, data: { url } }),
    );
    await deleteUpload(old.url);
  });

  revalidatePath("/admin");

  return result.error ? result : { message: "Replaced." };
}

export async function deletePdf(rawId: string): Promise<Result> {
  if (!(await getUserWho(PERMISSIONS.admin))) {
    return NOT_ALLOWED;
  }

  const id = idSchema.parse(rawId);
  const old = await db.pdf.findUnique({ where: { id } });

  if (!old) {
    return GONE;
  }

  await db.pdf.delete({ where: { id } });
  await deleteUpload(old.url);
  revalidatePath("/admin");

  return {};
}
