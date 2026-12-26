"use client";

import MuiTable from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Column<T> = {
  key: string;
  header: ReactNode;
  className?: string;
  align?: "left" | "center" | "right";
  render: (row: T) => ReactNode;
};

export function Table<T>({
  columns,
  data,
  rowKey,
  empty,
  fill = false,
  onRowClick,
}: {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  empty?: ReactNode;
  fill?: boolean;
  onRowClick?: (row: T) => void;
}) {
  return (
    <TableContainer
      className={cn("scrollbar-hidden", fill && "min-h-0 flex-1")}
      sx={{
        overflow: "auto",
        maxWidth: "100%",
        ...(fill ? { height: "100%" } : {}),
      }}
    >
      <MuiTable stickyHeader sx={{ width: "100%", minWidth: "max-content" }}>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableCell
                key={column.key}
                align={column.align}
                className={cn(column.className)}
              >
                {column.header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.length === 0 ? (
            <TableRow>
              <TableCell colSpan={columns.length} align="center">
                {empty ?? "Không có dữ liệu"}
              </TableCell>
            </TableRow>
          ) : (
            data.map((row) => (
              <TableRow
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                sx={onRowClick ? { cursor: "pointer" } : undefined}
              >
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    align={column.align}
                    className={cn(column.className)}
                  >
                    {column.render(row)}
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </MuiTable>
    </TableContainer>
  );
}
