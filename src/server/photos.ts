import "server-only";
import { del, put } from "@vercel/blob";
import { randomUUID } from "node:crypto";
import { ART_COUNT, isUpload, toArtImage } from "@/ui/picture";

const MOST_BYTES = 4 * 1024 * 1024;
const JPEG_START = [0xff, 0xd8, 0xff];

export class UploadError extends Error {}

/** Looks at the file itself, because the name and the type can say anything. */
function isJpeg(bytes: Uint8Array): boolean {
  return JPEG_START.every((byte, index) => bytes[index] === byte);
}

async function uploadPhoto(photo: File): Promise<string> {
  if (photo.size > MOST_BYTES) {
    throw new UploadError("That photo's too big. Try a smaller one.");
  }

  const bytes = new Uint8Array(await photo.arrayBuffer());

  if (!isJpeg(bytes)) {
    throw new UploadError("That file isn't a photo we can read.");
  }

  const { url } = await put(`${randomUUID()}.jpg`, Buffer.from(bytes), {
    access: "public",
    contentType: "image/jpeg",
  });

  return url;
}

function readArt(form: FormData): string | null {
  const art = form.get("art");
  const picked = typeof art === "string" && art !== "" ? Number(art) : NaN;
  const isReal = Number.isInteger(picked) && picked >= 0 && picked < ART_COUNT;

  return isReal ? toArtImage(picked) : null;
}

/** The new photo, the algorithm that was picked, or whatever it was before. */
export async function savePicture(
  form: FormData,
  current: string,
): Promise<string> {
  const photo = form.get("photo");

  if (photo instanceof File && photo.size > 0) {
    return uploadPhoto(photo);
  }

  return readArt(form) ?? current;
}

/** Deletes a photo nobody uses anymore. The site still works if this fails, so it only gets logged. */
export async function deleteUpload(image: string): Promise<void> {
  if (!isUpload(image)) {
    return;
  }

  try {
    await del(image);
  } catch (error) {
    console.error("Couldn't delete an old photo", error);
  }
}

/** Saves, then cleans up whichever photo isn't used anymore. */
export async function replacePicture(
  form: FormData,
  current: string,
  save: (image: string) => Promise<unknown>,
): Promise<void> {
  const image = await savePicture(form, current);

  try {
    await save(image);
  } catch (error) {
    if (image !== current) {
      await deleteUpload(image);
    }

    throw error;
  }

  if (image !== current) {
    await deleteUpload(current);
  }
}
