"use client";

import { useState } from "react";
import { addPdf, deletePdf, replacePdf } from "@/server/contentActions";
import { DeleteButton } from "@/ui/forms/DeleteButton";
import { Field } from "@/ui/forms/Field";
import { ResultLine } from "@/ui/forms/ResultLine";
import { type Result, useAction } from "@/ui/forms/useAction";
import { MOST_PDF_BYTES, PDF_TOO_BIG } from "./pdf";
import { PdfButton } from "./PdfButton";
import { Table } from "./Table";

export interface Pdf {
  id: string;
  name: string;
  url: string;
}

type Upload = (form: FormData) => Promise<Result>;

/** Bigger files wouldn't even reach the server. */
function checkSize(upload: Upload): Upload {
  return async (form) => {
    const isTooBig = (form.get("file") as File).size > MOST_PDF_BYTES;

    return isTooBig ? { error: PDF_TOO_BIG } : upload(form);
  };
}

function toForm(values: Record<string, string | File>): FormData {
  const form = new FormData();

  for (const [name, value] of Object.entries(values)) {
    form.set(name, value);
  }

  return form;
}

const add = checkSize(addPdf);
const replace = checkSize(replacePdf);

function NewPdf() {
  const [name, setName] = useState("");
  const { run, isBusy, result } = useAction(add);

  return (
    <>
      <div className="bar">
        <Field
          name="name"
          label="New PDF"
          hint="What it's called"
          value={name}
          onType={setName}
        />
        <PdfButton
          isBig
          isDisabled={isBusy}
          onPick={(file) => run(toForm({ name, file }))}
        >
          {isBusy ? "Adding" : "Pick the file"}
        </PdfButton>
      </div>
      <ResultLine result={result} />
    </>
  );
}

function PdfRow({ pdf: { id, name, url } }: { pdf: Pdf }) {
  const replacing = useAction(replace);
  const deleting = useAction(deletePdf);
  const isBusy = replacing.isBusy || deleting.isBusy;

  return (
    <tr>
      <td>
        <b>{name}</b>
        <ResultLine
          result={deleting.result.error ? deleting.result : replacing.result}
        />
      </td>
      <td>
        <div className="row">
          <a className="button plain" href={url}>
            Open
          </a>
          <PdfButton
            isDisabled={isBusy}
            onPick={(file) => replacing.run(toForm({ id, file }))}
          >
            {replacing.isBusy ? "Replacing" : "Replace"}
          </PdfButton>
          <DeleteButton isDisabled={isBusy} onDelete={() => deleting.run(id)} />
        </div>
      </td>
    </tr>
  );
}

export function PdfsTable({ pdfs }: { pdfs: Pdf[] }) {
  return (
    <>
      <NewPdf />
      {pdfs.length === 0 && <p>Nothing here.</p>}
      {pdfs.length > 0 && (
        <Table heads={["Name", ""]}>
          {pdfs.map((pdf) => (
            <PdfRow key={pdf.id} pdf={pdf} />
          ))}
        </Table>
      )}
    </>
  );
}
