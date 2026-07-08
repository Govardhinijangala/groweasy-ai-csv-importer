"use client";

import React from "react";
import { PreviewData } from "@/types";

interface PreviewTableProps {
  data: PreviewData;
}

const MAX_PREVIEW_ROWS = 100;

export function PreviewTable({ data }: PreviewTableProps) {
  const displayRecords = data.records.slice(0, MAX_PREVIEW_ROWS);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Showing {displayRecords.length} of {data.total} rows
        </span>
        <span>{data.headers.length} columns</span>
      </div>

      {/* Outer wrapper handles both H and V scroll */}
      <div
        className="relative max-h-[420px] overflow-auto rounded-lg border border-border"
        role="region"
        aria-label="CSV preview table"
      >
        <table className="min-w-full text-sm">
          <thead className="sticky top-0 z-10 bg-muted">
            <tr>
              <th className="sticky left-0 z-20 bg-muted px-3 py-2 text-left text-xs font-semibold text-muted-foreground w-10">
                #
              </th>
              {data.headers.map((header) => (
                <th
                  key={header}
                  className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold text-muted-foreground"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {displayRecords.map((row, idx) => (
              <tr
                key={idx}
                className="transition-colors hover:bg-muted/40"
              >
                <td className="sticky left-0 z-10 bg-background px-3 py-2 text-xs text-muted-foreground">
                  {idx + 1}
                </td>
                {data.headers.map((header) => (
                  <td
                    key={header}
                    className="max-w-[200px] truncate whitespace-nowrap px-3 py-2 text-foreground"
                    title={row[header] || ""}
                  >
                    {row[header] || (
                      <span className="text-muted-foreground/40">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {data.total > MAX_PREVIEW_ROWS && (
        <p className="text-xs text-muted-foreground text-center">
          Preview limited to {MAX_PREVIEW_ROWS} rows. All {data.total} rows will be imported.
        </p>
      )}
    </div>
  );
}
