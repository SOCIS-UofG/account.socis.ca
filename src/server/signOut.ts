import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SIGN_OUT_PATH, type Site, SITES } from "@/ui/sites";
import { SESSION_COOKIE } from "./session";

/** Every site has its own cookie, so signing out visits them all and ends on the home page. */
const STOPS: Site[] = ["account", "events", "clubs", "auth"];

export async function signOutOf(site: Site): Promise<never> {
  const next = STOPS[STOPS.indexOf(site) + 1];

  (await cookies()).set(SESSION_COOKIE.name, "", {
    ...SESSION_COOKIE.options,
    maxAge: 0,
  });

  redirect(next ? `${SITES[next]}${SIGN_OUT_PATH}` : SITES.home);
}
