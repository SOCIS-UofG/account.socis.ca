import NextAuth from "next-auth";
import { authOptions } from "@/server/session";

/** Only here so people can sign out. Signing in happens on auth.socis.ca. */
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
