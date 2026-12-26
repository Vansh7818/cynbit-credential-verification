"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ban, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea, Label, FieldError } from "@/components/ui/FormControls";

export function RevokeCertificateControl({
  recordId,
  certificateId,
}: {
  recordId: string;
  certificateId: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleRevoke(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (reason.trim().length < 8) {
      setError("Please enter a clear revocation reason (at least 8 characters).");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/admin/certificates/${recordId}/revoke`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: reason.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message || "Could not revoke certificate.");
        return;
      }

      setOpen(false);
      setReason("");
      router.refresh();
    } catch {
      setError("Network error while revoking certificate.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Button variant="danger" size="sm" onClick={() => setOpen(true)}>
        <Ban className="h-3.5 w-3.5" aria-hidden="true" />
        Revoke Credential
      </Button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="revoke-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="fixed inset-0 bg-navy-950/50 backdrop-blur-xs"
            onClick={() => !loading && setOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md rounded-xl bg-white p-6 shadow-elevated border border-slate-200">
            <h2 id="revoke-dialog-title" className="text-lg font-bold text-navy-900">
              Revoke {certificateId}?
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              This action does not delete the record. It marks the credential as{" "}
              <span className="font-semibold text-red-700">Revoked</span>, preserves
              audit history, and displays the reason below publicly.
            </p>

            <form onSubmit={handleRevoke} className="mt-4 space-y-4">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <Label htmlFor="revoke-reason">Public Revocation Reason *</Label>
                <Textarea
                  id="revoke-reason"
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Credential reissued under an updated cohort record."
                />
                <FieldError />
              </div>

              <div className="flex justify-end gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  disabled={loading}
                >
                  Cancel
                </Button>
                <Button type="submit" variant="danger" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Revoking…
                    </>
                  ) : (
                    "Confirm Revocation"
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
