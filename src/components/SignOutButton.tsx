"use client";

import { signOut } from "next-auth/react";
import { useState } from "react";
import { SITES } from "@/ui/sites";

/** Signs you out on every SOCIS site, because they all share the cookie. */
export function SignOutButton() {
  const [isBusy, setIsBusy] = useState(false);

  const handleClick = async (): Promise<void> => {
    setIsBusy(true);

    try {
      await signOut({ redirect: false });
      window.location.assign(SITES.home);
    } catch {
      setIsBusy(false);
    }
  };

  return (
    <button
      type="button"
      className="button big plain"
      disabled={isBusy}
      onClick={handleClick}
    >
      Sign out
    </button>
  );
}
