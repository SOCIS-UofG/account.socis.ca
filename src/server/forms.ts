import "server-only";
import { type z } from "zod";
import { type Result } from "@/ui/forms/useAction";
import { UploadError } from "./photos";

export const NOT_ALLOWED: Result = {
  error: "Your account can't do this. Try signing in again.",
};
export const GONE: Result = { error: "That's already gone." };

export function getFirstError({ issues }: z.ZodError): Result {
  return { error: issues[0].message };
}

/** Photo problems get told to the person. Everything else is ours, so it ends up in the logs. */
export async function catchUploadErrors(
  save: () => Promise<void>,
): Promise<Result> {
  try {
    await save();

    return {};
  } catch (error) {
    if (error instanceof UploadError) {
      return { error: error.message };
    }

    throw error;
  }
}
