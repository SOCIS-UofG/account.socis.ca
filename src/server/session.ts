import "server-only";
import { type NextAuthOptions, getServerSession } from "next-auth";
import { cache } from "react";
import { db } from "./db";
import { can, type Permission } from "./permissions";

const IS_SECURE = process.env.NODE_ENV !== "development";

export const SESSION_COOKIE = {
  name: IS_SECURE
    ? "__Secure-next-auth.session-token"
    : "next-auth.session-token",
  options: {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: IS_SECURE,
  },
} as const;

/** Passwords are only checked on the auth site. The other ones just read their cookie. */
export const authOptions: NextAuthOptions = {
  providers: [],
  cookies: { sessionToken: SESSION_COOKIE },
};

/** The person who's signed in. Never add their password or secret here. */
export const getUser = cache(async () => {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;

  if (!email) {
    return null;
  }

  return db.user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      roles: true,
      permissions: true,
    },
  });
});

export type SignedInUser = NonNullable<Awaited<ReturnType<typeof getUser>>>;

/** For actions: gives you the person, or nothing when they aren't allowed to do this. */
export async function getUserWho(
  permission: Permission,
): Promise<SignedInUser | null> {
  const user = await getUser();

  return can(user, permission) ? user : null;
}
