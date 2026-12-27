import type { ReactNode } from "react";

// Rows stack below lg. The explicit roles keep the table semantics that display: block removes.
export function SpecTable({ label, columns, rows }: { label: string; columns: [string, string][]; rows: ReactNode[][] }) {
  return (
    <table role="table" aria-label={label} className="w-full border-y border-ink text-left text-[15px] leading-[1.55] max-lg:block">
      <thead role="rowgroup" className="bg-wash max-lg:sr-only">
        <tr role="row">
          {columns.map(([name, width]) => (
            <th key={name} role="columnheader" scope="col" className={`label px-3 py-2.5 font-normal text-muted ${width}`}>{name}</th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="max-lg:block">
        {rows.map((cells, r) => (
          <tr key={r} role="row" className="border-t border-rule align-top hover:bg-wash max-lg:block max-lg:px-3 max-lg:py-5 max-lg:first:border-t-0">
            {cells.map((cell, c) => (
              <td key={c} role="cell" className="break-words max-lg:mb-3 max-lg:grid max-lg:grid-cols-[6.5rem_minmax(0,1fr)] max-lg:last:mb-0 lg:px-3 lg:py-4">
                <span aria-hidden="true" className="label pt-0.5 text-muted lg:hidden">{columns[c][0]}</span>
                <div>{cell}</div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
