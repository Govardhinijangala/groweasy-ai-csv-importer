"use client";

import React, { useState } from "react";
import { CRMRecord, ImportResult } from "@/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, XCircle, SkipForward } from "lucide-react";

interface ResultsTableProps {
  result: ImportResult;
}

const CRM_COLUMNS: { key: keyof CRMRecord; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "email", label: "Email" },
  { key: "country_code", label: "CC" },
  { key: "mobile_without_country_code", label: "Mobile" },
  { key: "company", label: "Company" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "country", label: "Country" },
  { key: "crm_status", label: "Status" },
  { key: "data_source", label: "Source" },
  { key: "lead_owner", label: "Lead Owner" },
  { key: "possession_time", label: "Possession" },
  { key: "created_at", label: "Created At" },
  { key: "crm_note", label: "Notes" },
  { key: "description", label: "Description" },
];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, "success" | "warning" | "destructive" | "secondary"> = {
    GOOD_LEAD_FOLLOW_UP: "success",
    DID_NOT_CONNECT: "warning",
    BAD_LEAD: "destructive",
    SALE_DONE: "success",
  };
  return (
    <Badge variant={map[status] || "secondary"} className="text-xs whitespace-nowrap">
      {status || "—"}
    </Badge>
  );
}

export function ResultsTable({ result }: ResultsTableProps) {
  const [page, setPage] = useState(1);
  const pageSize = 50;
  const totalPages = Math.ceil(result.records.length / pageSize);
  const pageRecords = result.records.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="rounded-full bg-blue-500/10 p-2">
              <CheckCircle className="h-5 w-5 text-blue-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-foreground">{result.total}</p>
              <p className="text-xs text-muted-foreground">Total Records</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="rounded-full bg-green-500/10 p-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                {result.successful}
              </p>
              <p className="text-xs text-muted-foreground">Imported</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="rounded-full bg-yellow-500/10 p-2">
              <SkipForward className="h-5 w-5 text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                {result.skipped}
              </p>
              <p className="text-xs text-muted-foreground">Skipped</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Errors */}
      {result.errors.length > 0 && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 space-y-1">
          <div className="flex items-center gap-2 text-sm font-medium text-destructive">
            <XCircle className="h-4 w-4" />
            {result.errors.length} batch error(s)
          </div>
          {result.errors.map((e, i) => (
            <p key={i} className="text-xs text-muted-foreground pl-6">
              {e}
            </p>
          ))}
        </div>
      )}

      {/* Table */}
      <div
        className="relative max-h-[500px] overflow-auto rounded-lg border border-border"
        role="region"
        aria-label="Imported CRM records"
      >
        <table className="min-w-full text-sm">
          <thead className="sticky top-0 z-10 bg-muted">
            <tr>
              <th className="sticky left-0 z-20 bg-muted px-3 py-2 text-left text-xs font-semibold text-muted-foreground w-10">
                #
              </th>
              {CRM_COLUMNS.map((col) => (
                <th
                  key={col.key}
                  className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold text-muted-foreground"
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {pageRecords.map((record, idx) => (
              <tr key={idx} className="transition-colors hover:bg-muted/40">
                <td className="sticky left-0 z-10 bg-background px-3 py-2 text-xs text-muted-foreground">
                  {(page - 1) * pageSize + idx + 1}
                </td>
                {CRM_COLUMNS.map((col) => (
                  <td
                    key={col.key}
                    className="max-w-[180px] truncate whitespace-nowrap px-3 py-2 text-foreground"
                    title={record[col.key]}
                  >
                    {col.key === "crm_status" ? (
                      <StatusBadge status={record.crm_status} />
                    ) : col.key === "data_source" ? (
                      <span className="text-xs font-mono">
                        {record.data_source || <span className="text-muted-foreground/40">—</span>}
                      </span>
                    ) : (
                      record[col.key] || <span className="text-muted-foreground/40">—</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-3 py-1 rounded border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Prev
          </button>
          <span className="text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-3 py-1 rounded border border-border hover:bg-muted disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
