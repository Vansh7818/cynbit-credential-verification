"use client";

import { useState } from "react";
import { Upload, Loader2, AlertCircle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea, Label } from "@/components/ui/FormControls";
import { Card } from "@/components/ui/Display";

const SAMPLE_CSV = `holderName,programTitle,issueDate,expiresAt,credentialType
Neha Kulkarni (Demo),Full Stack Engineering Lab,2026-12-01,2029-12-01,Internship Completion
Arjun Rao (Demo),Cloud Architecture Sprint,2026-12-05,,Specialization Badge`;

interface PreviewRow {
  rowNumber: number;
  valid: boolean;
  errors?: string[];
  raw: Record<string, string>;
}

export default function BulkImportPage() {
  const [csv, setCsv] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<{
    validCount: number;
    invalidCount: number;
    rows: PreviewRow[];
  } | null>(null);
  const [result, setResult] = useState<{
    importedCount: number;
    skippedCount: number;
  } | null>(null);

  async function runImport(dryRun: boolean) {
    setError(null);
    setResult(null);
    if (!csv.trim()) {
      setError("Paste CSV content or load the sample template first.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/admin/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csv, dryRun }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || "Import request failed.");
        return;
      }

      if (dryRun) {
        setPreview({
          validCount: data.validCount,
          invalidCount: data.invalidCount,
          rows: data.rows,
        });
      } else {
        setResult({
          importedCount: data.importedCount,
          skippedCount: data.skippedCount,
        });
        setPreview(null);
      }
    } catch {
      setError("Network error while communicating with import API.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Bulk CSV Import</h1>
        <p className="text-sm text-slate-600 mt-1">
          Validate and import up to 250 demo credentials in a single database transaction (ADMIN only).
        </p>
      </div>

      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="csv-input" className="mb-0">
            CSV Payload
          </Label>
          <button
            type="button"
            onClick={() => {
              setCsv(SAMPLE_CSV);
              setPreview(null);
              setResult(null);
            }}
            className="text-xs font-semibold text-brand-700 hover:text-brand-800"
          >
            Load Sample Template
          </button>
        </div>

        <Textarea
          id="csv-input"
          rows={8}
          value={csv}
          onChange={(e) => setCsv(e.target.value)}
          placeholder="holderName,programTitle,issueDate,expiresAt,credentialType"
          className="font-mono text-xs"
        />

        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800">
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div role="status" className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Import complete: <strong>{result.importedCount}</strong> imported,{" "}
              <strong>{result.skippedCount}</strong> duplicates skipped.
            </span>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => void runImport(true)} disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
            Validate Preview
          </Button>
          <Button onClick={() => void runImport(false)} disabled={loading || !csv.trim()}>
            <Upload className="h-4 w-4" aria-hidden="true" />
            Commit Import
          </Button>
        </div>
      </Card>

      {preview && (
        <Card className="overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between text-sm">
            <h2 className="font-semibold text-navy-900">Validation Preview</h2>
            <span className="text-xs text-slate-600">
              {preview.validCount} valid · {preview.invalidCount} invalid
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="px-4 py-2.5">Row</th>
                  <th className="px-4 py-2.5">Holder</th>
                  <th className="px-4 py-2.5">Program</th>
                  <th className="px-4 py-2.5">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {preview.rows.map((r) => (
                  <tr key={r.rowNumber}>
                    <td className="px-4 py-2.5 font-mono">{r.rowNumber}</td>
                    <td className="px-4 py-2.5">{r.raw.holderName || "—"}</td>
                    <td className="px-4 py-2.5">{r.raw.programTitle || "—"}</td>
                    <td className="px-4 py-2.5">
                      {r.valid ? (
                        <span className="font-semibold text-emerald-700">Valid</span>
                      ) : (
                        <span className="font-semibold text-red-700">
                          {r.errors?.join("; ")}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
