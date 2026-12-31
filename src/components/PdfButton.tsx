"use client";

import { type ChangeEvent } from "react";

interface PdfButtonProps {
  children: string;
  isBig?: boolean;
  isDisabled: boolean;
  onPick: (file: File) => void;
}

export function PdfButton({
  children,
  isBig = false,
  isDisabled,
  onPick,
}: PdfButtonProps) {
  const handleChange = ({ target }: ChangeEvent<HTMLInputElement>): void => {
    const file = target.files?.[0];

    if (file) {
      onPick(file);
    }

    target.value = "";
  };

  return (
    <label className={`button upload ${isBig ? "big" : "plain"}`}>
      {children}
      <input
        className="hidden"
        type="file"
        accept="application/pdf,.pdf"
        disabled={isDisabled}
        onChange={handleChange}
      />
    </label>
  );
}
