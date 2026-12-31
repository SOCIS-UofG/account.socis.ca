"use client";

import { useState } from "react";
import { Chips } from "@/ui/forms/Chips";
import { Header } from "@/ui/Header";
import { type SiteLinks } from "@/ui/siteLinks";
import { LinksTable } from "./LinksTable";
import { type Pdf, PdfsTable } from "./PdfsTable";
import { type Person } from "./PersonRow";
import { type ContentList, ContentTable, PeopleList } from "./SearchLists";

const TABS = [
  "People",
  "Events",
  "Clubs",
  "Projects",
  "Links",
  "PDFs",
] as const;

type Tab = (typeof TABS)[number];

export interface AdminLists {
  people: Person[];
  content: Record<"Events" | "Clubs" | "Projects", ContentList>;
  links: SiteLinks;
  pdfs: Pdf[];
}

function TabContent({ tab, lists }: { tab: Tab; lists: AdminLists }) {
  switch (tab) {
    case "People":
      return <PeopleList people={lists.people} />;
    case "Links":
      return <LinksTable links={lists.links} />;
    case "PDFs":
      return <PdfsTable pdfs={lists.pdfs} />;
    default:
      // The key empties the search when you go to another list
      return <ContentTable key={tab} {...lists.content[tab]} />;
  }
}

export function AdminPanel({ lists }: { lists: AdminLists }) {
  const [tab, setTab] = useState<Tab>("People");

  return (
    <>
      <Header
        word="ADMIN"
        tools={
          <Chips
            label="What to manage"
            options={TABS}
            picked={tab}
            onPick={setTab}
          />
        }
      >
        Only admins see this page.
      </Header>
      <section className="band raised">
        <TabContent tab={tab} lists={lists} />
      </section>
    </>
  );
}
