"use client";

import { type ReactNode, useState } from "react";
import { Chips } from "@/ui/forms/Chips";
import { Field } from "@/ui/forms/Field";
import { Header } from "@/ui/Header";
import { type Person, PersonRow } from "./PersonRow";

export interface ContentRow {
  id: string;
  name: string;
  /** The day of an event, or what a club or project says about itself. */
  about: string;
  going?: number;
  editUrl: string;
}

export interface ContentList {
  rows: ContentRow[];
  newLabel: string;
  newUrl: string;
}

const PEOPLE = "People";

type ContentName = "Events" | "Clubs" | "Projects";
type ListName = typeof PEOPLE | ContentName;

const LIST_NAMES: ListName[] = [PEOPLE, "Events", "Clubs", "Projects"];

interface AdminPanelProps {
  people: Person[];
  content: Record<ContentName, ContentList>;
}

function matches(search: string, ...texts: string[]): boolean {
  const wanted = search.trim().toLowerCase();

  return texts.some((text) => text.toLowerCase().includes(wanted));
}

function Table({ heads, children }: { heads: string[]; children: ReactNode }) {
  return (
    <table>
      <thead>
        <tr>
          {heads.map((head) => (
            <th key={head}>
              {head || <span className="hidden">Actions</span>}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}

function ContentTable({ rows }: { rows: ContentRow[] }) {
  return (
    <Table heads={["Name", "About", ""]}>
      {rows.map(({ id, name, about, going, editUrl }) => (
        <tr key={id}>
          <td>
            <b>{name}</b>
          </td>
          <td>
            {about}
            {going !== undefined && `, ${going} going`}
          </td>
          <td>
            <a className="button plain" href={editUrl}>
              Edit
            </a>
          </td>
        </tr>
      ))}
    </Table>
  );
}

export function AdminPanel({ people, content }: AdminPanelProps) {
  const [list, setList] = useState<ListName>(PEOPLE);
  const [search, setSearch] = useState("");
  const current = list === PEOPLE ? null : content[list];
  const shownPeople = people.filter(({ name, email }) =>
    matches(search, name, email),
  );
  const shownRows = current?.rows.filter(({ name }) => matches(search, name));
  const isEmpty = (shownRows ?? shownPeople).length === 0;

  const pickList = (name: ListName): void => {
    setList(name);
    setSearch("");
  };

  return (
    <>
      <Header
        word="ADMIN"
        tools={
          <Chips
            label="What to manage"
            options={LIST_NAMES}
            picked={list}
            onPick={pickList}
          />
        }
      >
        Only admins see this page.
      </Header>
      <section className="band raised">
        <div className="bar">
          <Field
            name="search"
            label="Search"
            type="search"
            hint="Type a name"
            value={search}
            onType={setSearch}
          />
          {current && (
            <a className="button big" href={current.newUrl}>
              {current.newLabel}
            </a>
          )}
        </div>
        {isEmpty && <p>Nothing here.</p>}
        {!isEmpty && shownRows && <ContentTable rows={shownRows} />}
        {!isEmpty && !shownRows && (
          <Table heads={["Name", "Roles", "Can do", ""]}>
            {shownPeople.map((person) => (
              <PersonRow key={person.id} person={person} />
            ))}
          </Table>
        )}
      </section>
    </>
  );
}
