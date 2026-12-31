import "server-only";
import { encode } from "next-auth/jwt";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomUUID } from "node:crypto";
import { SITES } from "@/ui/sites";
import { SESSION_COOKIE } from "./session";
import { getSecret, readTicket, type SignInSite } from "./ticket";

const STATE_COOKIE = "signin-state";
const PATH_COOKIE = "signin-path";
const STATE_SECONDS = 60 * 30;
const SESSION_SECONDS = 60 * 60 * 24 * 30;

/** The page somebody was on, so they end up there again. */
function getPath(request: Request): string {
  const referer = request.headers.get("referer");

  if (!referer || !URL.canParse(referer)) {
    return "/";
  }

  const { host, pathname } = new URL(referer);
  const isOurs = host === request.headers.get("host");

  // Browsers read "//somewhere" as another site
  return isOurs && !pathname.startsWith("//") ? pathname : "/";
}

/** Sends people to auth, which sends them back with a ticket. */
export async function startSignIn(
  site: SignInSite,
  request: Request,
): Promise<never> {
  const state = randomUUID();
  const jar = await cookies();
  const options = { ...SESSION_COOKIE.options, maxAge: STATE_SECONDS };

  jar.set(STATE_COOKIE, state, options);
  jar.set(PATH_COOKIE, getPath(request), options);

  redirect(`${SITES.auth}/signin?${new URLSearchParams({ to: site, state })}`);
}

/** Trades the ticket for this site's own cookie. */
export async function finishSignIn(
  site: SignInSite,
  request: Request,
): Promise<never> {
  const token = new URL(request.url).searchParams.get("ticket") ?? "";
  const ticket = await readTicket(token);
  const jar = await cookies();
  const state = jar.get(STATE_COOKIE)?.value;
  const path = jar.get(PATH_COOKIE)?.value ?? "/";

  jar.delete(STATE_COOKIE);
  jar.delete(PATH_COOKIE);

  if (!ticket || ticket.site !== site || ticket.state !== state) {
    redirect("/");
  }

  const session = await encode({
    token: { email: ticket.email },
    secret: getSecret(),
    maxAge: SESSION_SECONDS,
  });

  jar.set(SESSION_COOKIE.name, session, {
    ...SESSION_COOKIE.options,
    maxAge: SESSION_SECONDS,
  });
  redirect(path);
}
