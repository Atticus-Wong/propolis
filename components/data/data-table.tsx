"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";

type Column<T> = {
  key: string;
  header: string;
  render?: (row: T) => React.ReactNode;
  className?: string;
};

type DataTableProps<T> = {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (row: T) => void;
  selectable?: boolean;
  onSelectionChange?: (selected: T[]) => void;
  className?: string;
  emptyMessage?: string;
};

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  onRowClick,
  selectable = false,
  onSelectionChange,
  className,
  emptyMessage = "No data",
}: DataTableProps<T>) {
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());

  const toggleAll = () => {
    if (selectedKeys.size === data.length) {
      setSelectedKeys(new Set());
      onSelectionChange?.([]);
    } else {
      const all = new Set(data.map((_, i) => String(i)));
      setSelectedKeys(all);
      onSelectionChange?.(data);
    }
  };

  const toggleRow = (index: number) => {
    const next = new Set(selectedKeys);
    const key = String(index);
    if (next.has(key)) {
      next.delete(key);
    } else {
      next.add(key);
    }
    setSelectedKeys(next);
    const selectedRows = data.filter((_, i) => next.has(String(i)));
    onSelectionChange?.(selectedRows);
  };

  if (data.length === 0) {
    return (
      <div className={cn("rounded-lg border border-border bg-card p-8 text-center", className)}>
        <p className="text-sm text-muted-foreground">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={cn("overflow-x-auto rounded-lg border border-border", className)}>
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-muted/50">
            {selectable && (
              <th className="w-10 px-3 py-2 text-left">
                <Checkbox
                  checked={selectedKeys.size === data.length && data.length > 0}
                  onCheckedChange={toggleAll}
                />
              </th>
            )}
            {columns.map((col) => (
              <th
                key={col.key}
                className={cn(
                  "px-3 py-2 text-left text-[12px] font-medium uppercase tracking-wider text-muted-foreground",
                  col.className
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr
              key={i}
              onClick={() => onRowClick?.(row)}
              className={cn(
                "border-b border-border last:border-b-0 transition-colors hover:bg-muted/50",
                onRowClick && "cursor-pointer",
                selectedKeys.has(String(i)) && "bg-primary/5"
              )}
            >
              {selectable && (
                <td className="w-10 px-3 py-2">
                  <Checkbox
                    checked={selectedKeys.has(String(i))}
                    onCheckedChange={() => toggleRow(i)}
                  />
                </td>
              )}
              {columns.map((col) => (
                <td key={col.key} className={cn("px-3 py-2 text-[14px]", col.className)}>
                  {col.render ? col.render(row) : (row[col.key] as React.ReactNode)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}