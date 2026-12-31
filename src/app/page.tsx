import Link from "next/link";
import { Profile } from "@/components/Profile";
import { SignOutButton } from "@/components/SignOutButton";
import { getEvents, summarize } from "@/server/events";
import { can, PERMISSIONS } from "@/server/permissions";
import { getUser } from "@/server/session";
import { EventPoster } from "@/ui/EventPoster";
import { Header } from "@/ui/Header";
import { SignInFirst } from "@/ui/notices";
import { isUpload } from "@/ui/picture";
import { getPosition } from "@/ui/roles";
import { SITES } from "@/ui/sites";

export default async function AccountPage() {
  const user = await getUser();

  if (!user) {
    return <SignInFirst site="account" />;
  }

  const { upcoming } = await getEvents();
  const going = upcoming.filter(({ rsvps }) => rsvps.includes(user.id));
  const title = getPosition(user.roles)?.title ?? "member";

  return (
    <>
      <Header
        word="ACCOUNT"
        tools={
          <>
            {can(user, PERMISSIONS.admin) && (
              <Link className="button big" href="/admin">
                Admin
              </Link>
            )}
            <SignOutButton />
          </>
        }
      >
        Your card and your events.
      </Header>
      <Profile
        name={user.name}
        email={user.email}
        note={`SOCIS ${title}`}
        photo={isUpload(user.image) ? user.image : undefined}
      />
      <section className="band">
        <h2 className="title">
          {going.length > 0 ? "You're going to" : "No plans yet?"}
        </h2>
        {going.length === 0 && (
          <a className="button big" href={SITES.events}>
            Find an event
          </a>
        )}
      </section>
      <section className="posters">
        {going.map((event) => (
          <EventPoster
            key={event.id}
            event={summarize(event)}
            base={SITES.events}
          />
        ))}
      </section>
    </>
  );
}
