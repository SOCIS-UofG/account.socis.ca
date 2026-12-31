import { type Metadata, type Viewport } from "next";
import { type ReactNode } from "react";
import { getLinks } from "@/server/siteLinks";
import { getUser } from "@/server/session";
import { Shell } from "@/ui/Shell";
import { SITES } from "@/ui/sites";

export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#0b0b0c" };

export const metadata: Metadata = {
  metadataBase: new URL(SITES.account),
  title: { default: "Account | SOCIS", template: "%s | SOCIS" },
  description: "Your SOCIS card and the events you're going to.",
  openGraph: { siteName: "SOCIS", type: "website" },
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [user, links] = await Promise.all([getUser(), getLinks()]);

  return (
    <Shell site="account" links={links} isSignedIn={user !== null}>
      {children}
    </Shell>
  );
}
