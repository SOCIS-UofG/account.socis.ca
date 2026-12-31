import { SIGN_OUT_PATH } from "@/ui/sites";

/** A plain link, because Next.js opens its own links early, and that would sign you out. */
export function SignOutButton() {
  return (
    <a className="button big plain" href={SIGN_OUT_PATH}>
      Sign out
    </a>
  );
}
