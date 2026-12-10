"use client";

import * as React from "react";
import {
  RiCheckLine,
  RiFileCopyLine,
  RiFileExcel2Line,
} from "@remixicon/react";

import type { Source } from "@/lib/api";
import { Counter } from "@/components/base/badges/counter";
import { Button } from "@/components/base/buttons/button";
import { SearchField } from "@/components/base/search-field/search-field";
import { cx } from "@/utils/cx";

interface ExcelSheet {
  name: string;
  rowCount: number;
  columnCount: number;
  rows: string[][];
}

function getColumnLetter(colIndex: number): string {
  let letter = "";
  let temp = colIndex + 1;
  while (temp > 0) {
    const mod = (temp - 1) % 26;
    letter = String.fromCharCode(65 + mod) + letter;
    temp = Math.floor((temp - mod) / 26);
  }
  return letter;
}

function parseRawContentToSheets(content: string): ExcelSheet[] {
  if (!content || !content.trim()) return [];
  const rawBlocks = content.split(/(?=^##\s+)/m).filter(Boolean);

  if (rawBlocks.length === 0) {
    const lines = content.split("\n").filter((l) => l.trim().length > 0);
    const rows = lines.map((l) =>
      l.includes("\t")
        ? l.split("\t").map((c) => c.trim())
        : l.includes("|")
          ? l
              .split("|")
              .filter(Boolean)
              .map((c) => c.trim())
          : l.split(",").map((c) => c.trim()),
    );
    const maxCols = rows.reduce((max, r) => Math.max(max, r.length), 0);
    const normalized = rows.map((r) => {
      const copy = [...r];
      while (copy.length < maxCols) copy.push("");
      return copy;
    });

    return [
      {
        name: "Sheet 1",
        rowCount: normalized.length,
        columnCount: maxCols,
        rows: normalized,
      },
    ];
  }

  return rawBlocks.map((block, idx) => {
    const lines = block.split("\n").filter((l) => l.trim().length > 0);
    let name = `Sheet ${idx + 1}`;
    let dataLines = lines;

    if (lines[0]?.startsWith("## ")) {
      name = lines[0].replace(/^##\s+/, "").trim() || name;
      dataLines = lines.slice(1);
    }

    const rows = dataLines.map((l) =>
      l.includes("\t")
        ? l.split("\t").map((c) => c.trim())
        : l.includes("|")
          ? l
              .split("|")
              .filter(Boolean)
              .map((c) => c.trim())
          : l.split(",").map((c) => c.trim()),
    );

    const maxCols = rows.reduce((max, r) => Math.max(max, r.length), 0);
    const normalized = rows.map((r) => {
      const copy = [...r];
      while (copy.length < maxCols) copy.push("");
      return copy;
    });

    return {
      name,
      rowCount: normalized.length,
      columnCount: maxCols,
      rows: normalized,
    };
  });
}

export function ExcelTableView({ source }: { source: Source }) {
  const [activeSheetIdx, setActiveSheetIdx] = React.useState(0);
  const [filterQuery, setFilterQuery] = React.useState("");
  const [hasCopied, setHasCopied] = React.useState(false);

  const sheets: ExcelSheet[] = React.useMemo(() => {
    const metaSheets = source.metadata?.sheets;
    if (Array.isArray(metaSheets) && metaSheets.length > 0) {
      return metaSheets as ExcelSheet[];
    }
    return parseRawContentToSheets(source.content || "");
  }, [source.metadata?.sheets, source.content]);

  React.useEffect(() => {
    if (activeSheetIdx >= sheets.length) {
      setActiveSheetIdx(0);
    }
  }, [sheets.length, activeSheetIdx]);

  const activeSheet = sheets[activeSheetIdx] ?? null;

  const displayRows = React.useMemo(() => {
    if (!activeSheet || !activeSheet.rows) return [];
    if (!filterQuery.trim()) return activeSheet.rows;
    const q = filterQuery.toLowerCase();
    return activeSheet.rows.filter((row) =>
      row.some((cell) => cell.toLowerCase().includes(q)),
    );
  }, [activeSheet, filterQuery]);

  const maxColumns = React.useMemo(() => {
    if (!activeSheet || !activeSheet.rows) return 0;
    return activeSheet.columnCount || (activeSheet.rows[0]?.length ?? 0);
  }, [activeSheet]);

  const copySheetData = React.useCallback(() => {
    if (!activeSheet) return;
    const tsv = activeSheet.rows.map((r) => r.join("\t")).join("\n");
    navigator.clipboard.writeText(tsv).catch(() => undefined);
    setHasCopied(true);
    setTimeout(() => setHasCopied(false), 2000);
  }, [activeSheet]);

  if (!sheets || sheets.length === 0 || !activeSheet) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <div className="mb-3 flex size-11 items-center justify-center rounded-2xl bg-background-primary-default shadow-2xs">
          <RiFileExcel2Line
            className="size-5 text-state-success-text"
            aria-hidden
          />
        </div>
        <p className="text-body-medium text-text-primary">
          No sheet data found
        </p>
        <p className="mt-1 max-w-xs text-body-2-regular text-text-secondary">
          The workbook appears to be empty or could not be formatted into a
          table.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="flex shrink-0 flex-col gap-2 border-b border-separator-border px-3 py-2.5">
        {sheets.length > 1 ? (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {sheets.map((sheet, index) => {
              const isActive = index === activeSheetIdx;
              return (
                <button
                  key={`${sheet.name}-${index}`}
                  type="button"
                  onClick={() => {
                    setActiveSheetIdx(index);
                    setFilterQuery("");
                  }}
                  className={cx(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-caption-1-medium whitespace-nowrap transition-colors",
                    isActive
                      ? "bg-background-primary-default text-text-primary shadow-2xs"
                      : "text-text-secondary hover:bg-background-secondary-hover hover:text-text-primary",
                  )}
                >
                  <RiFileExcel2Line
                    className={cx(
                      "size-3.5 shrink-0",
                      isActive
                        ? "text-state-success-text"
                        : "text-foreground-icon-tertiary",
                    )}
                    aria-hidden
                  />
                  <span>{sheet.name}</span>
                  <Counter color={isActive ? "primary" : "neutral"}>
                    {sheet.rowCount}
                  </Counter>
                </button>
              );
            })}
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 flex-1">
            <SearchField
              size="small"
              aria-label={`Search ${activeSheet.name}`}
              placeholder={`Search ${activeSheet.name}...`}
              value={filterQuery}
              onChange={setFilterQuery}
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden font-mono text-caption-1-regular text-text-tertiary sm:inline">
              {displayRows.length} × {maxColumns}
            </span>
            <Button
              variant="secondary"
              size="xs"
              leadingIcon={hasCopied ? RiCheckLine : RiFileCopyLine}
              onClick={copySheetData}
            >
              {hasCopied ? "Copied" : "Copy"}
            </Button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="min-h-0 flex-1 overflow-auto bg-background-primary-default">
        <table className="w-full border-collapse text-start text-body-2-regular">
          <thead className="sticky top-0 z-20 bg-background-secondary-default">
            <tr className="border-b border-border-table">
              <th className="sticky start-0 z-30 w-11 min-w-11 border-e border-border-table bg-background-secondary-default px-2 py-1.5 text-center font-mono text-caption-1-semibold text-text-tertiary select-none">
                #
              </th>
              {Array.from({ length: maxColumns }).map((_, colIdx) => (
                <th
                  key={`col-${colIdx}`}
                  className="min-w-28 max-w-64 truncate border-e border-border-table px-3 py-1.5 text-start font-mono text-caption-1-semibold text-text-secondary select-none"
                >
                  {getColumnLetter(colIdx)}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-separator-border">
            {displayRows.length === 0 ? (
              <tr>
                <td
                  colSpan={maxColumns + 1}
                  className="p-8 text-center text-body-2-regular text-text-tertiary"
                >
                  {filterQuery
                    ? `No rows matching "${filterQuery}"`
                    : "This sheet has no rows."}
                </td>
              </tr>
            ) : (
              displayRows.map((row, rowIdx) => {
                const isHeaderRow =
                  rowIdx === 0 &&
                  !filterQuery &&
                  row.some((cell) => isNaN(Number(cell)) && cell.length > 0);

                return (
                  <tr
                    key={`row-${rowIdx}`}
                    className={cx(
                      "group transition-colors hover:bg-background-secondary-hover",
                      isHeaderRow &&
                        "bg-background-secondary-default/50 font-medium",
                    )}
                  >
                    <td className="sticky start-0 z-10 w-11 min-w-11 border-e border-border-table bg-background-secondary-default px-2 py-1.5 text-center font-mono text-caption-1-regular text-text-tertiary select-none">
                      {rowIdx + 1}
                    </td>

                    {Array.from({ length: maxColumns }).map((_, cellIdx) => {
                      const cellValue = row[cellIdx] ?? "";
                      const isNumeric =
                        cellValue.trim().length > 0 &&
                        !isNaN(Number(cellValue));

                      return (
                        <td
                          key={`cell-${rowIdx}-${cellIdx}`}
                          title={cellValue}
                          className={cx(
                            "min-w-28 max-w-64 truncate border-e border-separator-border px-3 py-1.5 text-text-primary",
                            isNumeric && "text-end font-mono",
                          )}
                        >
                          {cellValue || (
                            <span className="text-text-tertiary/40 select-none">
                              -
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
