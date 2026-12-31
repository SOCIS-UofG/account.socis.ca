"use client";

import { type FormEvent, useId, useState } from "react";
import { saveLink } from "@/server/contentActions";
import { ResultLine } from "@/ui/forms/ResultLine";
import { useAction } from "@/ui/forms/useAction";
import { LINK_NAMES, type LinkName, type SiteLinks } from "@/ui/siteLinks";
import { Table } from "./Table";

const LABELS: Record<LinkName, { name: string; where: string }> = {
  discord: { name: "Discord", where: "The bottom of every page" },
  instagram: { name: "Instagram", where: "The bottom of every page" },
  linktree: { name: "Linktree", where: "Join" },
  github: { name: "GitHub", where: "The bottom of every page" },
  apply: { name: "Exec application", where: "Join" },
  updates: { name: "Email updates", where: "Join" },
  suggest: { name: "Suggest an event", where: "Events" },
  calendar: { name: "Calendar", where: "Events" },
  questionnaire: {
    name: "Planning questionnaire",
    where: "After you post an event",
  },
  steps: { name: "Planning steps", where: "After you post an event" },
};

function LinkRow({ link, saved }: { link: LinkName; saved: string }) {
  const { name, where } = LABELS[link];
  const { run, isBusy, result } = useAction(saveLink);
  const [url, setUrl] = useState(saved);
  const formId = useId();

  const submit = (event: FormEvent): void => {
    event.preventDefault();
    run(link, url);
  };

  return (
    <tr>
      <td>
        <b>{name}</b>
        <small>{where}</small>
      </td>
      <td className="wide">
        <form id={formId} className="field" onSubmit={submit}>
          <input
            aria-label={`Link for ${name}`}
            value={url}
            inputMode="url"
            autoComplete="off"
            onChange={(event) => setUrl(event.target.value)}
          />
        </form>
        <ResultLine result={result} />
      </td>
      <td>
        <button
          className="button plain"
          form={formId}
          disabled={isBusy || url === saved}
        >
          Save
        </button>
      </td>
    </tr>
  );
}

export function LinksTable({ links }: { links: SiteLinks }) {
  return (
    <Table heads={["Name", "Link", ""]}>
      {LINK_NAMES.map((link) => (
        <LinkRow key={link} link={link} saved={links[link]} />
      ))}
    </Table>
  );
}
