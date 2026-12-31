import "server-only";
import { type AdminLists } from "@/components/AdminPanel";
import { formatDate } from "@/ui/dates";
import { SITES } from "@/ui/sites";
import { db } from "./db";
import { getEvents } from "./events";
import { getLinks } from "./siteLinks";

/** Everything on the admin page. Check that somebody's an admin before you call this. */
export async function getAdminLists(): Promise<AdminLists> {
  const [people, { upcoming, past }, clubs, projects, links, pdfs] =
    await Promise.all([
      db.user.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          roles: true,
          permissions: true,
        },
        orderBy: { name: "asc" },
      }),
      getEvents(),
      db.club.findMany({ orderBy: { createdAt: "asc" } }),
      db.initiative.findMany({ orderBy: { createdAt: "asc" } }),
      getLinks(),
      db.pdf.findMany({ orderBy: { createdAt: "asc" } }),
    ]);

  return {
    people,
    links,
    pdfs: pdfs.map(({ id, name, url }) => ({
      id,
      name,
      url: new URL(url, SITES.home).href,
    })),
    content: {
      Events: {
        newLabel: "New event",
        newUrl: `${SITES.events}/create`,
        rows: [...upcoming, ...past].map(({ id, name, date, rsvps }) => ({
          id,
          name,
          about: formatDate(date),
          going: rsvps.length,
          editUrl: `${SITES.events}/edit/${id}`,
        })),
      },
      Clubs: {
        newLabel: "New club",
        newUrl: `${SITES.clubs}/create`,
        rows: clubs.map(({ id, name, description }) => ({
          id,
          name,
          about: description,
          editUrl: `${SITES.clubs}/edit/${id}`,
        })),
      },
      Projects: {
        newLabel: "New project",
        newUrl: `${SITES.clubs}/projects/create`,
        rows: projects.map(({ id, name, description }) => ({
          id,
          name,
          about: description,
          editUrl: `${SITES.clubs}/projects/edit/${id}`,
        })),
      },
    },
  };
}
