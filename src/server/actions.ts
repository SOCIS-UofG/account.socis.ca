"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { type Result } from "@/ui/forms/useAction";
import { getRoleOptions } from "@/ui/roles";
import { db } from "./db";
import { catchUploadErrors, getFirstError, GONE, NOT_ALLOWED } from "./forms";
import { LONGEST_NAME } from "./limits";
import { PERMISSIONS } from "./permissions";
import { deleteUpload, replacePicture } from "./photos";
import { getUser, getUserWho } from "./session";

const idSchema = z.string().min(1);
const nameSchema = z
  .string()
  .trim()
  .min(1, "You need a name.")
  .max(LONGEST_NAME, "That name's too long.");
const permissionSchema = z.enum(PERMISSIONS);
const MOST_ROLES = 20;

/** Changes your own name and photo, and nothing else. */
export async function saveProfile(form: FormData): Promise<Result> {
  const user = await getUser();

  if (!user) {
    return NOT_ALLOWED;
  }

  const parsed = nameSchema.safeParse(form.get("name"));

  if (!parsed.success) {
    return getFirstError(parsed.error);
  }

  // There's no picking an algorithm here, only photos
  form.delete("art");

  const result = await catchUploadErrors(() =>
    replacePicture(form, user.image, (image) =>
      db.user.update({
        where: { id: user.id },
        data: { name: parsed.data, image },
      }),
    ),
  );

  if (result.error) {
    return result;
  }

  revalidatePath("/", "layout");

  return { message: "Saved." };
}

export async function setRoles(
  rawId: string,
  rawRoles: string[],
): Promise<Result> {
  if (!(await getUserWho(PERMISSIONS.admin))) {
    return NOT_ALLOWED;
  }

  const id = idSchema.parse(rawId);
  const roles = z.array(z.string()).max(MOST_ROLES).parse(rawRoles);
  const person = await db.user.findUnique({
    where: { id },
    select: { roles: true },
  });

  if (!person) {
    return GONE;
  }

  // Old roles that aren't in the list can stay, but nobody can add new ones like that
  const allowed = new Set([
    ...getRoleOptions(new Date().getFullYear()),
    ...person.roles,
  ]);

  if (!roles.every((role) => allowed.has(role))) {
    return { error: "That role doesn't exist." };
  }

  await db.user.update({
    where: { id },
    data: { roles: [...new Set(roles)] },
  });
  revalidatePath("/admin");

  return {};
}

export async function setPermission(
  rawId: string,
  rawPermission: string,
  isOn: boolean,
): Promise<Result> {
  const admin = await getUserWho(PERMISSIONS.admin);

  if (!admin) {
    return NOT_ALLOWED;
  }

  const id = idSchema.parse(rawId);
  const permission = permissionSchema.parse(rawPermission);

  if (id === admin.id && permission === PERMISSIONS.admin && !isOn) {
    return { error: "You can't take admin away from yourself." };
  }

  // One statement, so quick clicks can't undo each other
  const count = isOn
    ? await db.$executeRaw`
        UPDATE "User"
        SET permissions = array_append(array_remove(permissions, ${permission}), ${permission})
        WHERE id = ${id}`
    : await db.$executeRaw`
        UPDATE "User" SET permissions = array_remove(permissions, ${permission})
        WHERE id = ${id}`;

  revalidatePath("/admin");

  return count === 0 ? GONE : {};
}

export async function deleteUser(rawId: string): Promise<Result> {
  const admin = await getUserWho(PERMISSIONS.admin);

  if (!admin) {
    return NOT_ALLOWED;
  }

  const id = idSchema.parse(rawId);

  if (id === admin.id) {
    return { error: "You can't delete your own account here." };
  }

  const person = await db.user.findUnique({
    where: { id },
    select: { image: true },
  });

  if (!person) {
    return GONE;
  }

  await db.$transaction([
    db.$executeRaw`
      UPDATE "Event" SET rsvps = array_remove(rsvps, ${id})
      WHERE ${id} = ANY(rsvps)`,
    db.user.delete({ where: { id } }),
  ]);
  await deleteUpload(person.image);
  revalidatePath("/admin");

  return { message: "Deleted." };
}
