"use client";

import { useState } from "react";
import { Field } from "@/ui/forms/Field";
import { type Person, PersonEditor, PersonRow } from "./PersonRow";
import { Table } from "./Table";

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

function matches(search: string, ...texts: string[]): boolean {
  const wanted = search.trim().toLowerCase();

  return texts.some((text) => text.toLowerCase().includes(wanted));
}

function SearchField({
  value,
  onType,
}: {
  value: string;
  onType: (value: string) => void;
}) {
  return (
    <Field
      name="search"
      label="Search"
      type="search"
      hint="Type a name"
      value={value}
      onType={onType}
    />
  );
}

export function PeopleList({ people }: { people: Person[] }) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const shown = people.filter(({ name, email }) =>
    matches(search, name, email),
  );

  return (
    <>
      <div className="bar">
        <SearchField value={search} onType={setSearch} />
      </div>
      {shown.length === 0 && <p>Nothing here.</p>}
      {shown.length > 0 && (
        <Table heads={["Name", "Roles", "Can do", ""]} isFixed>
          {shown.map((person) =>
            person.id === editing ? (
              <PersonEditor
                key={person.id}
                person={person}
                onClose={() => setEditing(null)}
              />
            ) : (
              <PersonRow
                key={person.id}
                person={person}
                onEdit={() => setEditing(person.id)}
              />
            ),
          )}
        </Table>
      )}
    </>
  );
}

export function ContentTable({ rows, newLabel, newUrl }: ContentList) {
  const [search, setSearch] = useState("");
  const shown = rows.filter(({ name }) => matches(search, name));

  return (
    <>
      <div className="bar">
        <SearchField value={search} onType={setSearch} />
        <a className="button big" href={newUrl}>
          {newLabel}
        </a>
      </div>
      {shown.length === 0 && <p>Nothing here.</p>}
      {shown.length > 0 && (
        <Table heads={["Name", "About", ""]}>
          {shown.map(({ id, name, about, going, editUrl }) => (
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
      )}
    </>
  );
}
