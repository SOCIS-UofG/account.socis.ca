import { signOutOf } from "@/server/signOut";

export function GET(): Promise<never> {
  return signOutOf("account");
}
