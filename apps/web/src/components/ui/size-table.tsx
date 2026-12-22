import type { ReactNode } from "react";

export interface SizeTableRow {
  id: string;
  /** The first cell: the size as the visitor reads it. Also the radio's name. */
  label: ReactNode;
  cells: readonly ReactNode[];
  hidden?: boolean;
  /** The row has a mat: its cell in the `mat` column gets `data-mat` (CSS prefixes "With a mat"). */
  mat?: boolean;
}

/**
 * Design system SizeTable as a size chooser: each row's first cell is a `th scope="row"` with a
 * visually hidden radio and its label, all radios in one group (one tab stop, arrow keys select).
 * The label's hit area covers the row (widgets.css); `onClick` on the row backs it up where a
 * browser does not position inside a table row. Rows of another shape stay in the HTML, `hidden`.
 * Explicit roles keep the table semantics where the phone layout changes `display` (WebKit).
 * With `title` the caption is a visible card head (plus `meta`); `selectable={false}` is a plain
 * table: no radios, no row clicks. `wrapHead` lets the column headers wrap.
 */
export function SizeTable({
  caption,
  title,
  meta,
  selectable = true,
  wrapHead = false,
  name = "size",
  columns,
  rows,
  value,
  onSelect,
}: {
  /** The visually hidden caption, when there is no `title`. */
  caption?: string;
  title?: string;
  meta?: ReactNode;
  selectable?: boolean;
  /** For a header longer than its column: headers stay on one line otherwise. */
  wrapHead?: boolean;
  name?: string;
  columns: readonly { label: ReactNode; num?: boolean; mat?: boolean }[];
  rows: readonly SizeTableRow[];
  value?: string;
  onSelect?: (id: string) => void;
}) {
  const select = selectable ? onSelect : undefined;
  return (
    // A plain table may scroll sideways in its box on a phone, so the box takes focus for the keyboard.
    <div
      className={wrapHead ? "fs-table-wrap fs-table-wrap-head" : "fs-table-wrap"}
      {...(selectable ? {} : { tabIndex: 0, role: "region", "aria-label": title ?? caption })}
    >
      <table className={selectable ? "fs-table" : "fs-table fs-table-static"} role="table">
        {title ? (
          <caption className="fs-table-cap">
            <span className="fs-table-cap-in">
              <span className="fs-table-title">{title}</span>
              {meta ? <span className="fs-table-meta">{meta}</span> : null}
            </span>
          </caption>
        ) : (
          <caption className="fs-sr">{caption}</caption>
        )}
        <colgroup>
          {columns.map((column, index) => (
            <col key={index} className={column.num ? "fs-col-num" : undefined} />
          ))}
        </colgroup>
        <thead>
          <tr role="row">
            {columns.map((column, index) => (
              <th key={index} scope="col" role="columnheader">
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const id = `${name}-${row.id}`;
            return (
              <tr
                key={row.id}
                role="row"
                hidden={row.hidden}
                onClick={
                  select &&
                  ((event) => {
                    // The label and the radio already select through onChange.
                    if (!(event.target as Element).closest("label, input")) select(row.id);
                  })
                }
              >
                <th scope="row" role="rowheader" className={columns[0]?.num ? "fs-num" : undefined}>
                  {selectable ? (
                    <>
                      <input
                        type="radio"
                        className="fs-sr"
                        name={name}
                        id={id}
                        value={row.id}
                        checked={row.id === value}
                        onChange={() => select?.(row.id)}
                        readOnly={!select}
                      />
                      <label htmlFor={id}>{row.label}</label>
                    </>
                  ) : (
                    row.label
                  )}
                </th>
                {row.cells.map((cell, index) => (
                  <td
                    key={index}
                    role="cell"
                    className={columns[index + 1]?.num ? "fs-num" : undefined}
                    data-mat={row.mat && columns[index + 1]?.mat ? "" : undefined}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
