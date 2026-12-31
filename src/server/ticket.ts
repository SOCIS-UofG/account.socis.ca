import "server-only";
import { decode, encode } from "next-auth/jwt";
import { z } from "zod";

/** The sites people can sign in to. Auth hands them over with a ticket. */
export const signInSiteSchema = z.enum(["account", "events", "clubs"]);

export type SignInSite = z.infer<typeof signInSiteSchema>;

const PURPOSE = "ticket";
const TICKET_SECONDS = 60;

const ticketSchema = z.object({
  email: z.string(),
  site: signInSiteSchema,
  /** Random, and also in a cookie, so a ticket only works in the browser that asked for it. */
  state: z.string().min(1),
});

type Ticket = z.infer<typeof ticketSchema>;

export function getSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET;

  if (!secret) {
    throw new Error("NEXTAUTH_SECRET isn't set");
  }

  return secret;
}

/** The salt keeps a ticket from working as anything else, like a sign-in cookie. */
export function createTicket(ticket: Ticket): Promise<string> {
  return encode({
    token: ticket,
    secret: getSecret(),
    salt: PURPOSE,
    maxAge: TICKET_SECONDS,
  });
}

export async function readTicket(token: string): Promise<Ticket | null> {
  try {
    const content = await decode({ token, secret: getSecret(), salt: PURPOSE });

    return ticketSchema.parse(content);
  } catch {
    return null;
  }
}
