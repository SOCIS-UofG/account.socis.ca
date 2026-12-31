import "server-only";
import { type z } from "zod";
import { type Result } from "@/ui/forms/useAction";
import { PhotoError } from "./photos";

export const NOT_ALLOWED: Result = {
  error: "Your account can't do this. Try signing in again.",
};
export const GONE: Result = { error: "That's already gone." };

export function getFirstError({ issues }: z.ZodError): Result {
  return { error: issues[0].message };
}

/** Photo problems get told to the person. Everything else is ours, so it ends up in the logs. */
export async function catchPhotoErrors(
  save: () => Promise<void>,
): Promise<Result> {
  try {
    await save();

    return {};
  } catch (error) {
    if (error instanceof PhotoError) {
      return { error: error.message };
    }

    throw error;
  }
}
