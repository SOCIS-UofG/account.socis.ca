import { type ReactNode } from "react";

interface TableProps {
  heads: string[];
  /** Every column gets the same width, so nothing jumps when a row changes. */
  isFixed?: boolean;
  children: ReactNode;
}

export function Table({ heads, isFixed = false, children }: TableProps) {
  return (
    <table className={isFixed ? "fixed" : undefined}>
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
