import { ReactNode } from "react";

import {
  Typography,
  TextField,
  Stack,
  Table,
  TableContainer,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
} from "@mui/material";

interface SectionProps {
  title: string;
  children: ReactNode;
}

export function Section({ title, children }: SectionProps) {
  return (
    <Stack spacing={2}>
      <Typography variant="h6" sx={{ color: "#512da8", fontWeight: 600 }}>
        {title}
      </Typography>
      {children}
    </Stack>
  );
}

interface NumberInputProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
}

export function NumberInput({ label, value, onChange }: NumberInputProps) {
  return (
    <TextField
      label={label}
      type="number"
      size="small"
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
      fullWidth
    />
  );
}

interface SummaryItemProps {
  label: string;
  value: string;
}

export function SummaryItem({ label, value }: SummaryItemProps) {
  return (
    <Stack sx={{ flex: 1 }}>
      <Typography>{label}</Typography>
      <Typography sx={{ fontWeight: 600 }}>{value}</Typography>
    </Stack>
  );
}

interface StatusTextProps {
  value: string;
  color: string;
}

export function StatusText({ value, color }: StatusTextProps) {
  return (
    <Typography variant="body2" sx={{ color, fontWeight: 500 }}>
      {value}
    </Typography>
  );
}

interface DataTableProps {
  headers: string[];
  rows: ReactNode[][];
}

export function DataTable({ headers, rows }: DataTableProps) {
  return (
    <TableContainer>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ backgroundColor: "#ede7f6" }}>
            {headers.map((header) => (
              <TableCell key={header} sx={{ fontWeight: 600 }}>
                {header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>

        <TableBody>
          {rows.map((row, index) => (
            <TableRow key={index}>
              {row.map((cell, cellIndex) => (
                <TableCell key={cellIndex}>{cell}</TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}