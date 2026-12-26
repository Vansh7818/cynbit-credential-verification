import Papa from "papaparse";
import { csvRowSchema, type CsvRowInput } from "./validation";

export const MAX_CSV_ROWS = 250;
export const MAX_CSV_BYTES = 1024 * 1024; // 1 MB

export interface ParsedCsvRow {
  rowNumber: number;
  valid: boolean;
  data?: CsvRowInput;
  errors?: string[];
  raw: Record<string, string>;
}

/**
 * Neutralizes spreadsheet formula injection prefixes (=, +, -, @, tab, CR)
 * when exporting CSV files.
 */
export function sanitizeCsvCell(value: string | null | undefined): string {
  const text = value ?? "";
  if (/^[=+\-@\t\r]/.test(text)) {
    return `'${text}`;
  }
  return text;
}

export function parseCertificatesCsv(csvContent: string): {
  rows: ParsedCsvRow[];
  validCount: number;
  invalidCount: number;
  error?: string;
} {
  if (!csvContent.trim()) {
    return { rows: [], validCount: 0, invalidCount: 0, error: "CSV file is empty." };
  }

  const parsed = Papa.parse<Record<string, string>>(csvContent, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim(),
  });

  if (parsed.errors.length > 0 && parsed.data.length === 0) {
    return {
      rows: [],
      validCount: 0,
      invalidCount: 0,
      error: parsed.errors[0]?.message || "Could not parse CSV content.",
    };
  }

  if (parsed.data.length > MAX_CSV_ROWS) {
    return {
      rows: [],
      validCount: 0,
      invalidCount: 0,
      error: `Maximum ${MAX_CSV_ROWS} rows allowed per import batch.`,
    };
  }

  const rows: ParsedCsvRow[] = parsed.data.map((rawRow, idx) => {
    const result = csvRowSchema.safeParse(rawRow);
    if (result.success) {
      return {
        rowNumber: idx + 2, // 1-indexed including header row
        valid: true,
        data: result.data,
        raw: rawRow,
      };
    }

    return {
      rowNumber: idx + 2,
      valid: false,
      errors: result.error.issues.map((issue) => `${issue.path.join(".") || "row"}: ${issue.message}`),
      raw: rawRow,
    };
  });

  const validCount = rows.filter((r) => r.valid).length;
  const invalidCount = rows.length - validCount;

  return { rows, validCount, invalidCount };
}
