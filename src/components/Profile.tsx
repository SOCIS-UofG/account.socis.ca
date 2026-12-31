"use client";

import { type FormEvent, useState } from "react";
import { saveProfile } from "@/server/actions";
import { LONGEST_NAME } from "@/server/limits";
import { Field } from "@/ui/forms/Field";
import { PhotoButton, type PickedPhoto } from "@/ui/forms/PhotoButton";
import { ResultLine } from "@/ui/forms/ResultLine";
import { useAction } from "@/ui/forms/useAction";
import { MemberCard } from "@/ui/MemberCard";

interface ProfileProps {
  name: string;
  email: string;
  note: string;
  photo?: string;
}

export function Profile({ name: saved, email, note, photo }: ProfileProps) {
  const [name, setName] = useState(saved);
  const [picked, setPicked] = useState<PickedPhoto | null>(null);
  const { run, isBusy, result } = useAction(saveProfile);

  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    if (picked) {
      form.set("photo", picked.file);
    }

    run(form);
  };

  return (
    <section className="band raised split">
      <MemberCard name={name} note={note} photo={picked?.url ?? photo} isPass />
      <form onSubmit={submit}>
        <h2 className="title">That&apos;s you</h2>
        <div className="fields">
          <Field
            name="name"
            label="Name"
            value={name}
            maxLength={LONGEST_NAME}
            isRequired
            onType={setName}
          />
          <Field
            name="email"
            label="Email"
            value={email}
            isLocked
            onType={() => undefined}
          />
          <div className="row">
            <button className="button big" disabled={isBusy}>
              {isBusy ? "Saving" : "Save"}
            </button>
            <PhotoButton onPick={setPicked}>
              {photo ? "Change the photo" : "Add a photo"}
            </PhotoButton>
          </div>
          <ResultLine result={result} />
        </div>
      </form>
    </section>
  );
}
