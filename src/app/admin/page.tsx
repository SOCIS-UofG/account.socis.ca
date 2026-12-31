import { type Metadata } from "next";
import { AdminPanel } from "@/components/AdminPanel";
import { getAdminLists } from "@/server/admin";
import { can, PERMISSIONS } from "@/server/permissions";
import { getUser } from "@/server/session";
import { NotAllowed, SignInFirst } from "@/ui/notices";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminPage() {
  const user = await getUser();

  if (!user) {
    return <SignInFirst site="account" />;
  }

  if (!can(user, PERMISSIONS.admin)) {
    return <NotAllowed />;
  }

  return <AdminPanel lists={await getAdminLists()} />;
}
